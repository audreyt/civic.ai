# Standing instructions for one issue. Trace laws quantify over any finite event list.
# notRemoved excludes any replacement attempt targeting the id, even a refused one.

import Base
import ./kernel.bend as K

def nightNotes(s: K.Night) -> K.NoteList:
  match s:
    case K.Night{notes, withdrawn, locks, bank}:
      notes

def nightWithdrawn(s: K.Night) -> K.NatList:
  match s:
    case K.Night{notes, withdrawn, locks, bank}:
      withdrawn

def nightLocks(s: K.Night) -> K.NatList:
  match s:
    case K.Night{notes, withdrawn, locks, bank}:
      locks

def nightBank(s: K.Night) -> K.Bank:
  match s:
    case K.Night{notes, withdrawn, locks, bank}:
      bank

def briefNotes(b: K.Brief) -> K.NoteList:
  match b:
    case K.Brief{notes, locks}:
      notes

def briefLocks(b: K.Brief) -> K.NatList:
  match b:
    case K.Brief{notes, locks}:
      locks

# 1a. remembered: a note heard fresh (neither withdrawn nor already standing)
# stays in the brief of every later run WITH ITS EXACT DIRECTIVE CONTENT,
# whatever ran in between, so long as no event withdraws or replaces it.
law remembered:
  for s: K.Night
  for id: Nat
  for d: String
  for es: K.NightEventList
  for k: K.RunKind
  for e1: {K.hasNat(nightWithdrawn(s), id) == False{} : Bool}
  for e2: {K.hasNote(nightNotes(s), id) == False{} : Bool}
  for e3: {K.notRemoved(es, id) == True{} : Bool}
  {K.lookup(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Heard{K.Note{id, d}})), k)), id) == K.SSome{d} : K.MaybeString}

# 1b. remembered_existing: if an id was already standing with directive d0,
# hearing it again keeps d0 untouched in the brief of every later run so long
# as no event withdraws or replaces it.
law remembered_existing:
  for s: K.Night
  for id: Nat
  for d0: String
  for d: String
  for es: K.NightEventList
  for k: K.RunKind
  for e1: {K.lookup(nightNotes(s), id) == K.SSome{d0} : K.MaybeString}
  for e2: {K.notRemoved(es, id) == True{} : Bool}
  {K.lookup(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Heard{K.Note{id, d}})), k)), id) == K.SSome{d0} : K.MaybeString}

# 2. same_brief: a redraft and a patch get the same standing notes and the same locks.
law same_brief:
  for s: K.Night
  for es: K.NightEventList
  {K.brief(K.runTrace(es, s), K.Redraft{}) == K.brief(K.runTrace(es, s), K.Patch{}) : K.Brief}

# 3. running_forgets_nothing: Ran leaves notes and locks as they were.
law running_forgets_nothing:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for k2: K.RunKind
  {K.brief(K.step(s, K.Ran{k, p, g, a, kl, gp}), k2) == K.brief(s, k2) : K.Brief}

# 4. locks_stay: a locked section stays locked for the night.
law locks_stay:
  for s: K.Night
  for sec: Nat
  for es: K.NightEventList
  for k: K.RunKind
  {K.hasNat(briefLocks(K.brief(K.runTrace(es, K.step(s, K.Locked{sec})), k)), sec) == True{} : Bool}

# 5. withdrawn_stays_out: once withdrawn, a note id stays out of every later brief
# even if heard again later in the trace.
law withdrawn_stays_out:
  for s: K.Night
  for id: Nat
  for es: K.NightEventList
  for k: K.RunKind
  {K.hasNote(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Withdrawn{id})), k)), id) == False{} : Bool}

# 6a. no_double_idempotent: hearing the same id twice changes nothing.
law no_double_idempotent:
  for s: K.Night
  for id: Nat
  for d1: String
  for d2: String
  {K.step(K.step(s, K.Heard{K.Note{id, d1}}), K.Heard{K.Note{id, d2}}) == K.step(s, K.Heard{K.Note{id, d1}}) : K.Night}

# 6b. no_double_unique: starting from a duplicate-free night (including emptyNight),
# every trace preserves uniqueness (at most one entry per id).
law no_double_unique:
  for s: K.Night
  for es: K.NightEventList
  for eu: {K.uniqueNotes(nightNotes(s)) == True{} : Bool}
  {K.uniqueNotes(nightNotes(K.runTrace(es, s))) == True{} : Bool}

# 7. order_kept: a note heard after an earlier standing note comes after it,
# and stays after it along any later trace that neither withdraws nor replaces either.
law order_kept:
  for s: K.Night
  for a: Nat
  for b: Nat
  for db: String
  for es: K.NightEventList
  for ea: {K.hasNote(nightNotes(s), a) == True{} : Bool}
  for eb_absent: {K.hasNote(nightNotes(s), b) == False{} : Bool}
  for eb_open: {K.hasNat(nightWithdrawn(s), b) == False{} : Bool}
  for eneq: {Nat.is_eq(a, b) == False{} : Bool}
  for ewa: {K.notRemoved(es, a) == True{} : Bool}
  for ewb: {K.notRemoved(es, b) == True{} : Bool}
  {K.comesBefore(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Heard{K.Note{b, db}})), K.Redraft{})), a, b) == True{} : Bool}

# 8a. newest_word_can_win_old_out: once Replaced{old, by} takes effect, old leaves
# the brief for good — no later trace can bring old back into any brief.
law newest_word_can_win_old_out:
  for s: K.Night
  for old: Nat
  for by: Nat
  for es: K.NightEventList
  for k: K.RunKind
  for ec: {K.canReplaceNote(nightNotes(s), old, by) == True{} : Bool}
  {K.lookup(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Replaced{old, by})), k)), old) == K.SNone{} : K.MaybeString}

# 8b. newest_word_can_win_by_stays: once Replaced{old, by} takes effect, by remains
# in the brief with its exact directive content along any later trace not removing by.
law newest_word_can_win_by_stays:
  for s: K.Night
  for old: Nat
  for by: Nat
  for db: String
  for es: K.NightEventList
  for k: K.RunKind
  for ec: {K.canReplaceNote(nightNotes(s), old, by) == True{} : Bool}
  for eb: {K.lookup(nightNotes(s), by) == K.SSome{db} : K.MaybeString}
  for ew: {K.notRemoved(es, by) == True{} : Bool}
  {K.lookup(briefNotes(K.brief(K.runTrace(es, K.step(s, K.Replaced{old, by})), k)), by) == K.SSome{db} : K.MaybeString}

# 8c. newest_word_replaces_bank: once Replaced{old, by} takes effect on a night whose
# prior bank answered only old, a passing run that answers by (and not old) replaces the bank.
law newest_word_replaces_bank:
  for notes: K.NoteList
  for withdrawn: K.NatList
  for locks: K.NatList
  for old: Nat
  for by: Nat
  for p0: Nat
  for p1: Nat
  for k: K.RunKind
  for ec: {K.canReplaceNote(notes, old, by) == True{} : Bool}
  {nightBank(
    K.step(
      K.step(K.Night{notes, withdrawn, locks, K.Banked{p0, K.NCon{old, K.NNil{}}}}, K.Replaced{old, by}),
      K.Ran{k, p1, K.NCon{by, K.NNil{}}, K.NCon{by, K.NNil{}}, True{}, True{}}))
    == K.Banked{p1, K.NCon{by, K.NNil{}}} : K.Bank}

# 8d. replaced_needs_a_later_word: if old and by are not both standing with by heard
# after old, Replaced{old, by} leaves the entire night unchanged.
law replaced_needs_a_later_word:
  for s: K.Night
  for old: Nat
  for by: Nat
  for ec: {K.canReplaceNote(nightNotes(s), old, by) == False{} : Bool}
  {K.step(s, K.Replaced{old, by}) == s : K.Night}

# 9a. bank_guard_gates: a run whose gates failed keeps the exact previous bank.
law bank_guard_gates:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  {nightBank(K.step(s, K.Ran{k, p, g, a, kl, False{}})) == nightBank(s) : K.Bank}

# 9b. bank_guard_locks: a run that broke a locked section keeps the exact previous bank.
law bank_guard_locks:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for gp: Bool
  {nightBank(K.step(s, K.Ran{k, p, g, a, False{}, gp})) == nightBank(s) : K.Bank}

# 9c. bank_guard_given: a run that fails to answer every note it was given keeps
# the exact previous bank.
law bank_guard_given:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for eg: {K.allIn(g, a) == False{} : Bool}
  {nightBank(K.step(s, K.Ran{k, p, g, a, kl, gp})) == nightBank(s) : K.Bank}

# 9d. bank_guard_refused: whenever canReplace is False, the bank is unchanged.
law bank_guard_refused:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for er: {K.canReplace(nightNotes(s), nightBank(s), g, a, kl, gp) == False{} : Bool}
  {nightBank(K.step(s, K.Ran{k, p, g, a, kl, gp})) == nightBank(s) : K.Bank}

# 9e. bank_guard_only_if: canReplace implies gatesPassed, keptLocks, and allIn(given, answered).
law bank_guard_only_if:
  for notes: K.NoteList
  for bank: K.Bank
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  {K.implies(K.canReplace(notes, bank, g, a, kl, gp), Bool.and(gp, Bool.and(kl, K.allIn(g, a)))) == True{} : Bool}

# 10. bank_keeps_word: along any trace, if the bank answered a standing note
# (and it is neither withdrawn nor replaced), every later bank answers it.
law bank_keeps_word:
  for s: K.Night
  for id: Nat
  for es: K.NightEventList
  for en: {K.hasNote(nightNotes(s), id) == True{} : Bool}
  for eb: {K.bankAnswers(nightBank(s), id) == True{} : Bool}
  for ew: {K.notRemoved(es, id) == True{} : Bool}
  {K.bankAnswers(nightBank(K.runTrace(es, s)), id) == True{} : Bool}

# 11a. late_word_not_answered: a note heard while a run was under way (not in
# `given` and not previously answered) is not counted as answered by that run.
law late_word_not_answered:
  for s: K.Night
  for id: Nat
  for d: String
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for eb: {K.bankAnswers(nightBank(s), id) == False{} : Bool}
  for eg: {K.hasNat(g, id) == False{} : Bool}
  {K.bankAnswers(nightBank(K.step(K.step(s, K.Heard{K.Note{id, d}}), K.Ran{k, p, g, a, kl, gp})), id) == False{} : Bool}

# 11b. late_word_stays_due: a note heard while a run was under way (not
# withdrawn, not in `given`, not previously answered) stays due for the next run.
law late_word_stays_due:
  for s: K.Night
  for id: Nat
  for d: String
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for ew: {K.hasNat(nightWithdrawn(s), id) == False{} : Bool}
  for eb: {K.bankAnswers(nightBank(s), id) == False{} : Bool}
  for eg: {K.hasNat(g, id) == False{} : Bool}
  {K.isDue(K.step(K.step(s, K.Heard{K.Note{id, d}}), K.Ran{k, p, g, a, kl, gp}), id) == True{} : Bool}

# 12a. never_paperless_refused: a refused run never removes an existing bank.
law never_paperless_refused:
  for s: K.Night
  for k: K.RunKind
  for p: Nat
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  for hb: {K.hasBank(nightBank(s)) == True{} : Bool}
  for er: {K.canReplace(nightNotes(s), nightBank(s), g, a, kl, gp) == False{} : Bool}
  {K.hasBank(nightBank(K.step(s, K.Ran{k, p, g, a, kl, gp}))) == True{} : Bool}

# 12b. never_paperless_trace: once a bank exists, no trace ever removes it.
law never_paperless_trace:
  for s: K.Night
  for es: K.NightEventList
  for hb: {K.hasBank(nightBank(s)) == True{} : Bool}
  {K.hasBank(nightBank(K.runTrace(es, s))) == True{} : Bool}

# 13. empty_night_empty_brief: first draft / quiet night has an empty brief.
law empty_night_empty_brief:
  for k: K.RunKind
  {K.brief(K.emptyNight(), k) == K.Brief{K.MNil{}, K.NNil{}} : K.Brief}

# 14. quiet_night_first_draft: a passing first draft with no notes or locks banks cleanly.
law quiet_night_first_draft:
  for p: Nat
  {nightBank(K.step(K.emptyNight(), K.Ran{K.Redraft{}, p, K.NNil{}, K.NNil{}, True{}, True{}})) == K.Banked{p, K.NNil{}} : K.Bank}

# 15. bank_decision_matches_can_replace: scalar transport decision agrees with canReplace.
law bank_decision_matches_can_replace:
  for notes: K.NoteList
  for bank: K.Bank
  for g: K.NatList
  for a: K.NatList
  for kl: Bool
  for gp: Bool
  {String.eq(K.bankDecision(K.hasBank(bank), gp, kl, K.allIn(g, a), K.preservesBankWord(notes, bank, a)), "replace")
    == K.canReplace(notes, bank, g, a, kl, gp) : Bool}
