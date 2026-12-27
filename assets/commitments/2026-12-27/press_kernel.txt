# LAWS.bend — stated claims for the kami-press shipping kernel.
#
# Human-owned: every law here is an open claim about
# kernel/press_kernel.bend. PROOF.bend discharges each
# one; `bend PROOF.bend` is the gate. Conditional facts are stated as
# `implies(p, q) == True` so no hypothesis needs discrimination; equality
# hypotheses arrive as `for e: {a == b : T}` where a rewrite is the proof.

import Base
import ./kernel/press_kernel.bend as K

# ---------------------------------------------------------------------------
# Codec laws — the wire boundary parses strings into datatypes exactly once.
# ---------------------------------------------------------------------------

# Every route value round-trips through its wire text.
law route_text_read:
  for r: K.Route
  {K.Route.read(K.Route.text(r)) == r : K.Route}

# A parsed route is known iff its text is one of the five protocol routes.
law route_read_known:
  for s: String
  for e: {K.Route.is_known(K.Route.read(s)) == True{} : Bool}
  Or({String.eq(s, "pass") == True{} : Bool},
    Or({String.eq(s, "rewrite") == True{} : Bool},
      Or({String.eq(s, "repair") == True{} : Bool},
        Or({String.eq(s, "stop") == True{} : Bool},
          {String.eq(s, "revise_assignment") == True{} : Bool}))))

# The unknown sentinel is never a known route.
law route_unknown_not_known:
  {K.Route.is_known(K.RUnknown{}) == False{} : Bool}

# The string-level boundary predicate agrees with the typed route parser.
law is_known_route_spec:
  for s: String
  {K.isKnownRoute(s) == K.Route.is_known(K.Route.read(s)) : Bool}

# Verdicts: only "PASS" parses clean; every other string is hard integrity.
law verdict_read_pass:
  {K.Verdict.read("PASS") == K.VPass{} : K.Verdict}

law verdict_read_other:
  for s: String
  for e: {String.eq(s, "PASS") == False{} : Bool}
  {K.Verdict.read(s) == K.VOther{} : K.Verdict}

# Final-review verdicts: "PASS" and "FAIL" are the only named verdicts.
law fverdict_read_pass:
  {K.FVerdict.read("PASS") == K.FVPass{} : K.FVerdict}

law fverdict_read_fail:
  {K.FVerdict.read("FAIL") == K.FVFail{} : K.FVerdict}

law fverdict_read_other:
  for s: String
  for e1: {String.eq(s, "PASS") == False{} : Bool}
  for e2: {String.eq(s, "FAIL") == False{} : Bool}
  {K.FVerdict.read(s) == K.FVOther{} : K.FVerdict}

# QA actions: only "sanitize" is named; everything else is QAOther.
law qaaction_read_sanitize:
  {K.QaAction.read("sanitize") == K.QASanitize{} : K.QaAction}

law qaaction_read_other:
  for s: String
  for e: {String.eq(s, "sanitize") == False{} : Bool}
  {K.QaAction.read(s) == K.QAOther{} : K.QaAction}

# ---------------------------------------------------------------------------
# Budget laws — attempt consumption is monotone and bounded.
# ---------------------------------------------------------------------------

# attemptsExhausted is exactly attempt >= maxAttempts.
law exhausted_spec:
  for a: Nat
  for m: Nat
  {K.attemptsExhausted(a, m) == Nat.is_ge(a, m) : Bool}

# A zero budget is always exhausted.
law exhausted_zero_max:
  for a: Nat
  {K.attemptsExhausted(a, 0n) == True{} : Bool}

# At the boundary the budget is exhausted.
law exhausted_at_max:
  for a: Nat
  {K.attemptsExhausted(a, a) == True{} : Bool}

# Strictly below the budget it is not exhausted.
law not_exhausted_below:
  for a: Nat
  for m: Nat
  for e: {Nat.is_lt(a, m) == True{} : Bool}
  {K.attemptsExhausted(a, m) == False{} : Bool}

# The TS upper bound is a JS safe-integer concern; over Bend's arbitrary-
# precision Nat every counter is a valid budget.
law valid_budget_spec:
  for n: Nat
  {K.validBudget(n) == True{} : Bool}

# Exhaustion is monotone: once spent, a larger attempt count stays spent.
law exhausted_mono:
  for a: Nat
  for m: Nat
  for k: Nat
  {K.implies(Nat.is_ge(a, m), Nat.is_ge(Nat.add(a, k), m)) == True{} : Bool}

# ---------------------------------------------------------------------------
# decideReviewStep — the F-advisory / hard-integrity precedence.
#
# hardBlockers counts blockers on the canon-objective developmental
# dimensions (hardBlockerCount). Laws about the pre-hardening advisory and
# fail paths are stated at hardBlockers = 0, where the original precedence
# is unchanged; the new hard-blocker laws quantify over the whole domain.
# ---------------------------------------------------------------------------

# accept iff route is pass AND integrity is clean AND there are no hard
# blockers — a hard blocker prevents accept even on a pass route.
law review_accept_iff:
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.ReviewStep.is_accept(K.decideReviewStep(K.RPass{}, f, v, b, a, m, h))
    == Bool.and(K.integrityClean(v, b), Nat.is_eq(h, 0n)) : Bool}

# An unknown route always fails closed — it can never reach finish.
law review_unknown_fails:
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.decideReviewStep(K.RUnknown{}, f, v, b, a, m, h) == K.RSFail{} : K.ReviewStep}

# On rung F with clean integrity and no hard blockers, any known non-pass
# route is advisory. Stated at hardBlockers = 0: with hard blockers the
# route can never be advisory (review_hard_blocker_never_advisory).
law review_advisory:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  {K.implies(
    Bool.and(K.Route.is_work(r),
      Bool.and(f, K.integrityClean(v, b))),
    K.ReviewStep.is_advisory(K.decideReviewStep(r, f, v, b, a, m, 0n)))
    == True{} : Bool}

# A known non-pass route with dirty integrity or no failsafe fails when the
# budget is spent, the route is revise, or it is stop without failsafe —
# stated at hardBlockers = 0, where the original precedence holds.
law review_fail_conditions:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  {K.implies(
    Bool.and(K.Route.is_work(r),
      Bool.and(Bool.not(Bool.and(f, K.integrityClean(v, b))),
        Bool.or(Bool.or(K.Route.is_revise(r),
          Bool.and(K.Route.is_stop(r), Bool.not(f))),
          Nat.is_ge(a, m)))),
    K.ReviewStep.is_fail(K.decideReviewStep(r, f, v, b, a, m, 0n)))
    == True{} : Bool}

# revise_assignment with anything but clean-integrity failsafe fails —
# stated at hardBlockers = 0 (with hard blockers it repairs while the
# budget remains instead).
law review_revise_fails:
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  {K.implies(
    Bool.not(Bool.and(f, K.integrityClean(v, b))),
    K.ReviewStep.is_fail(K.decideReviewStep(K.RRevise{}, f, v, b, a, m, 0n)))
    == True{} : Bool}

# stop without failsafe always fails — stated at hardBlockers = 0 (with
# hard blockers it repairs while the budget remains instead).
law review_stop_no_failsafe:
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  {K.ReviewStep.is_fail(K.decideReviewStep(K.RStop{}, False{}, v, b, a, m, 0n))
    == True{} : Bool}

# A repair decision consumes budget: it is only reachable below the cap —
# for any hardBlockers.
law review_repair_budget:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    K.ReviewStep.is_repair(K.decideReviewStep(r, f, v, b, a, m, h)),
    Nat.is_lt(a, m))
    == True{} : Bool}

# Only rewrite, repair, or stop can produce a repair decision — stated at
# hardBlockers = 0 (with hard blockers revise_assignment also repairs while
# the budget remains).
law review_repair_route:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  {K.implies(
    K.ReviewStep.is_repair(K.decideReviewStep(r, f, v, b, a, m, 0n)),
    K.Route.is_repairable(r))
    == True{} : Bool}

# The review step is total: every route yields a decided outcome.
law review_step_decided:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.ReviewStep.is_decided(K.decideReviewStep(r, f, v, b, a, m, h))
    == True{} : Bool}

# A hard blocker is never advisory-accepted, whatever failsafe says.
law review_hard_blocker_never_advisory:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    Nat.is_ge(h, 1n),
    Bool.not(K.ReviewStep.is_advisory(K.decideReviewStep(r, f, v, b, a, m, h))))
    == True{} : Bool}

# With a hard blocker and a spent budget, EVERY route fails — including
# pass (hard blockers take precedence over accept) and unknown.
law review_hard_blocker_fails_when_exhausted:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    Bool.and(Nat.is_ge(h, 1n), Nat.is_ge(a, m)),
    K.ReviewStep.is_fail(K.decideReviewStep(r, f, v, b, a, m, h)))
    == True{} : Bool}

# Advisory accept requires zero hard blockers.
law review_advisory_requires_no_hard_blocker:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    K.ReviewStep.is_advisory(K.decideReviewStep(r, f, v, b, a, m, h)),
    Nat.is_eq(h, 0n))
    == True{} : Bool}

# A hard blocker prevents accept on EVERY route — including pass.
law review_hard_blocker_never_accept:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    Nat.is_ge(h, 1n),
    Bool.not(K.ReviewStep.is_accept(K.decideReviewStep(r, f, v, b, a, m, h))))
    == True{} : Bool}

# A hard blocker always yields repair or fail — never accept, never
# advisory, whatever the route.
law review_hard_blocker_repair_or_fail:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  {K.implies(
    Nat.is_ge(h, 1n),
    Bool.or(
      K.ReviewStep.is_repair(K.decideReviewStep(r, f, v, b, a, m, h)),
      K.ReviewStep.is_fail(K.decideReviewStep(r, f, v, b, a, m, h))))
    == True{} : Bool}

# A hard blocker on a known route repairs while the attempt budget remains.
law review_hard_blocker_repairs_with_budget:
  for r: K.Route
  for f: Bool
  for v: K.Verdict
  for b: Nat
  for a: Nat
  for m: Nat
  for h: Nat
  for e1: {Nat.is_ge(h, 1n) == True{} : Bool}
  for e2: {Nat.is_lt(a, m) == True{} : Bool}
  {K.implies(
    K.Route.is_known(r),
    K.ReviewStep.is_repair(K.decideReviewStep(r, f, v, b, a, m, h)))
    == True{} : Bool}

# ---------------------------------------------------------------------------
# hardBlockerCount — a failed canon-objective dimension counts at least one
# blocker even when the blockers array is empty.
# ---------------------------------------------------------------------------

# No failed hard dimension means no hard blockers.
law hard_count_zero_when_clean:
  for b: Nat
  {K.hardBlockerCount(False{}, b) == 0n : Nat}

# A failed hard dimension always counts at least one blocker.
law hard_count_at_least_one_when_failed:
  for b: Nat
  {Nat.is_ge(K.hardBlockerCount(True{}, b), 1n) == True{} : Bool}

# A failed hard dimension preserves a nonempty blocker count.
law hard_count_preserves_blockers:
  for b: Nat
  for e: {Nat.is_ge(b, 1n) == True{} : Bool}
  {K.hardBlockerCount(True{}, b) == b : Nat}

# The count is decided: zero, or at least one.
law hard_count_decided:
  for f: Bool
  for b: Nat
  Or({K.hardBlockerCount(f, b) == 0n : Nat},
    {Nat.is_ge(K.hardBlockerCount(f, b), 1n) == True{} : Bool})

# ---------------------------------------------------------------------------
# decideRepairMode — repair escalation for a single diagnostic.
# ---------------------------------------------------------------------------

# The repair mode is total: every input yields a decided outcome.
law repair_mode_decided:
  for s: Nat
  for d: Bool
  for l: Nat
  {K.RepairMode.is_decided(K.decideRepairMode(s, d, l)) == True{} : Bool}

# A deterministic fix is always taken — never refused, never re-asked.
law deterministic_fix_never_refused:
  for s: Nat
  for l: Nat
  {K.decideRepairMode(s, True{}, l) == K.RMDeterministic{} : K.RepairMode}

# A diagnostic already seen twice or more with no deterministic fix is
# refused outright — the model is never re-asked for it.
law repeat_diagnostic_stops_model_calls:
  for s: Nat
  for l: Nat
  for e: {Nat.is_ge(s, 2n) == True{} : Bool}
  {K.decideRepairMode(s, False{}, l) == K.RMRefuse{} : K.RepairMode}

# A model repair is only issued while the attempt budget remains.
law repair_mode_needs_budget:
  for s: Nat
  for d: Bool
  for l: Nat
  {K.implies(
    K.RepairMode.is_model(K.decideRepairMode(s, d, l)),
    Nat.is_ge(l, 1n))
    == True{} : Bool}

# ---------------------------------------------------------------------------
# repairPathUsable — a diagnostic's path must exist in the current candidate
# and have been computed at the current revision.
# ---------------------------------------------------------------------------

# An absent path is never usable.
law absent_path_never_usable:
  for d: Nat
  for c: Nat
  {K.repairPathUsable(False{}, d, c) == False{} : Bool}

# A diagnostic from an older revision is never usable.
law stale_revision_never_usable:
  for p: Bool
  for d: Nat
  for c: Nat
  for e: {Nat.is_eq(d, c) == False{} : Bool}
  {K.repairPathUsable(p, d, c) == False{} : Bool}

# A present path diagnosed at the current revision is usable.
law fresh_present_path_usable:
  for d: Nat
  for c: Nat
  for e: {Nat.is_eq(d, c) == True{} : Bool}
  {K.repairPathUsable(True{}, d, c) == True{} : Bool}

# The usability check is total: every input yields a concrete Bool.
law repair_path_decided:
  for p: Bool
  for d: Nat
  for c: Nat
  Or({K.repairPathUsable(p, d, c) == True{} : Bool},
    {K.repairPathUsable(p, d, c) == False{} : Bool})

# ---------------------------------------------------------------------------
# repairLoopStatus — defect-set progress classification.
# ---------------------------------------------------------------------------

# An empty history is progress.
law loop_empty_progress:
  for c: String
  {K.repairLoopStatus([], c) == K.LSProgress{} : K.LoopStatus}

# Repeating the most recent defect set is no-progress, never oscillation —
# the equal-to-last check runs before membership.
law loop_last_eq_no_progress:
  for l: String
  for seen: List<&2, String>
  for cur: String
  for e: {String.eq(l, cur) == True{} : Bool}
  {K.repairLoopStatus.go(Some{l}, seen, cur) == K.LSNoProgress{} : K.LoopStatus}

# An earlier repeat (different from the last set) is oscillation.
law loop_earlier_oscillation:
  for l: String
  for seen: List<&2, String>
  for cur: String
  for e1: {String.eq(l, cur) == False{} : Bool}
  for e2: {List.contains(~String, ~String.eq, seen, cur) == True{} : Bool}
  {K.repairLoopStatus.go(Some{l}, seen, cur) == K.LSOscillation{} : K.LoopStatus}

# A defect set absent from history is progress.
law loop_fresh_progress:
  for l: String
  for seen: List<&2, String>
  for cur: String
  for e1: {String.eq(l, cur) == False{} : Bool}
  for e2: {List.contains(~String, ~String.eq, seen, cur) == False{} : Bool}
  {K.repairLoopStatus.go(Some{l}, seen, cur) == K.LSProgress{} : K.LoopStatus}

# A singleton history repeats as no-progress.
law loop_singleton_same:
  for l: String
  for cur: String
  for e: {String.eq(l, cur) == True{} : Bool}
  {K.repairLoopStatus([l], cur) == K.LSNoProgress{} : K.LoopStatus}

# A singleton history with a different set is progress.
law loop_singleton_fresh:
  for l: String
  for cur: String
  for e: {String.eq(l, cur) == False{} : Bool}
  {K.repairLoopStatus([l], cur) == K.LSProgress{} : K.LoopStatus}

# The loop status is total: every history yields a decided outcome.
law loop_status_decided:
  for seen: List<&2, String>
  for cur: String
  {K.LoopStatus.is_decided(K.repairLoopStatus(seen, cur)) == True{} : Bool}

# ---------------------------------------------------------------------------
# decideQaRound — production QA round decisions.
# ---------------------------------------------------------------------------

# A passing round always passes.
law qa_passed_passes:
  for s: K.LoopStatus
  for c: Bool
  for r: Nat
  for m: Nat
  {K.decideQaRound(True{}, s, c, r, m) == K.QSPass{} : K.QaStep}

# No-progress refuses the loop.
law qa_no_progress_fails:
  for c: Bool
  for r: Nat
  for m: Nat
  {K.decideQaRound(False{}, K.LSNoProgress{}, c, r, m) == K.QSFail{} : K.QaStep}

# Oscillation refuses the loop.
law qa_oscillation_fails:
  for c: Bool
  for r: Nat
  for m: Nat
  {K.decideQaRound(False{}, K.LSOscillation{}, c, r, m) == K.QSFail{} : K.QaStep}

# A sanitize that changed the candidate continues the loop — even on the
# last round, because the post-loop check re-runs QA.
law qa_sanitize_continues:
  for r: Nat
  for m: Nat
  {K.decideQaRound(False{}, K.LSProgress{}, True{}, r, m) == K.QSSanitize{} : K.QaStep}

# On the last round with no sanitize change, the loop fails.
law qa_last_round_fails:
  for r: Nat
  for m: Nat
  for e: {Nat.is_ge(r, m) == True{} : Bool}
  {K.decideQaRound(False{}, K.LSProgress{}, False{}, r, m) == K.QSFail{} : K.QaStep}

# A model repair is only issued below the last round.
law qa_repair_bounded:
  for p: Bool
  for s: K.LoopStatus
  for c: Bool
  for r: Nat
  for m: Nat
  {K.implies(
    K.QaStep.is_repair(K.decideQaRound(p, s, c, r, m)),
    Nat.is_lt(r, m))
    == True{} : Bool}

# A repair decision requires a failed round, progress, and no sanitize change.
law qa_repair_conditions:
  for p: Bool
  for s: K.LoopStatus
  for c: Bool
  for r: Nat
  for m: Nat
  {K.implies(
    K.QaStep.is_repair(K.decideQaRound(p, s, c, r, m)),
    Bool.and(Bool.not(p),
      Bool.and(K.LoopStatus.is_progress(s), Bool.not(c))))
    == True{} : Bool}

# The QA step is total: every round yields a decided outcome.
law qa_step_decided:
  for p: Bool
  for s: K.LoopStatus
  for c: Bool
  for r: Nat
  for m: Nat
  {K.QaStep.is_decided(K.decideQaRound(p, s, c, r, m)) == True{} : Bool}

# ---------------------------------------------------------------------------
# decideFinalCheck — the post-loop sanitize-only re-check.
# ---------------------------------------------------------------------------

# An incomplete loop needs no extra check.
law final_check_incomplete_passes:
  for a: K.QaAction
  for q: Nat
  for m: Nat
  {K.decideFinalCheck(False{}, a, q, m) == K.FCPass{} : K.FinalCheck}

# A completed loop whose last action was a sanitize re-runs QA while the
# call budget (maxRounds + 1) holds.
law final_check_sanitize_reruns:
  for q: Nat
  for m: Nat
  for e: {Nat.is_le(q, m) == True{} : Bool}
  {K.decideFinalCheck(True{}, K.QASanitize{}, q, m) == K.FCRun{} : K.FinalCheck}

# A completed loop whose last action was not a sanitize fails.
law final_check_non_sanitize_fails:
  for a: K.QaAction
  for q: Nat
  for m: Nat
  for e: {K.QaAction.is_sanitize(a) == False{} : Bool}
  {K.decideFinalCheck(True{}, a, q, m) == K.FCFail{} : K.FinalCheck}

# The extra QA run is bounded: it only happens while qaCalls <= maxRounds.
law final_check_bounded:
  for l: Bool
  for a: K.QaAction
  for q: Nat
  for m: Nat
  {K.implies(
    K.FinalCheck.is_run(K.decideFinalCheck(l, a, q, m)),
    Nat.is_le(q, m))
    == True{} : Bool}

# A spent budget never re-runs QA.
law final_check_budget:
  for a: K.QaAction
  for q: Nat
  for m: Nat
  for e: {Nat.is_le(q, m) == False{} : Bool}
  {K.decideFinalCheck(True{}, a, q, m) == K.FCFail{} : K.FinalCheck}

# The final check is total: every completed-loop state yields a decision.
law final_check_decided:
  for l: Bool
  for a: K.QaAction
  for q: Nat
  for m: Nat
  {K.FinalCheck.is_decided(K.decideFinalCheck(l, a, q, m)) == True{} : Bool}

# ---------------------------------------------------------------------------
# decideFinalReview — only PASS finishes; FAIL and unknown verdicts fail
# closed. The rung-F advisory accept was removed (2026-09-19): a failed or
# unparseable visual review must never ship.
# ---------------------------------------------------------------------------

# PASS finishes.
law final_review_pass_finishes:
  {K.decideFinalReview(K.FVPass{}) == K.FRFinish{} : K.FReview}

# FAIL always fails — there is no advisory outcome.
law final_review_fail_fails:
  {K.decideFinalReview(K.FVFail{}) == K.FRFail{} : K.FReview}

# A malformed verdict (neither PASS nor FAIL) never finishes.
law final_review_other_fails:
  {K.decideFinalReview(K.FVOther{}) == K.FRFail{} : K.FReview}

# Only PASS finishes — fail is the only other outcome.
law final_review_only_pass_finishes:
  for v: K.FVerdict
  {K.FReview.is_finish(K.decideFinalReview(v))
    == K.FVerdict.is_pass(v) : Bool}

# The final review is total: every verdict yields a decided outcome.
law final_review_decided:
  for v: K.FVerdict
  {K.FReview.is_decided(K.decideFinalReview(v)) == True{} : Bool}

# ---------------------------------------------------------------------------
# Evidence-completeness contracts — qualityEvidenceComplete requires a
# positive expected count, exact coverage, and zero unresolved;
# visionEvidenceComplete requires a positive expected count, exact
# coverage, and a true conformance flag.
# ---------------------------------------------------------------------------

# The quality predicate is exactly: expected >= 1 AND checked == expected
# AND unresolved == 0.
law quality_complete_spec:
  for e: Nat
  for c: Nat
  for u: Nat
  {K.qualityEvidenceComplete(e, c, u)
    == Bool.and(Nat.is_ge(e, 1n),
      Bool.and(Nat.is_eq(c, e), Nat.is_eq(u, 0n))) : Bool}

# Completeness implies a positive expected count.
law quality_complete_positive:
  for e: Nat
  for c: Nat
  for u: Nat
  {K.implies(K.qualityEvidenceComplete(e, c, u), Nat.is_ge(e, 1n))
    == True{} : Bool}

# Completeness implies exact coverage.
law quality_complete_covers:
  for e: Nat
  for c: Nat
  for u: Nat
  {K.implies(K.qualityEvidenceComplete(e, c, u), Nat.is_eq(c, e))
    == True{} : Bool}

# Completeness implies nothing unresolved.
law quality_complete_no_unresolved:
  for e: Nat
  for c: Nat
  for u: Nat
  {K.implies(K.qualityEvidenceComplete(e, c, u), Nat.is_eq(u, 0n))
    == True{} : Bool}

# A zero expected count is never complete — no vacuous pass.
law quality_incomplete_no_expected:
  for c: Nat
  for u: Nat
  {K.qualityEvidenceComplete(0n, c, u) == False{} : Bool}

# A coverage gap is never complete.
law quality_incomplete_gap:
  for e: Nat
  for c: Nat
  for u: Nat
  for h: {Nat.is_eq(c, e) == False{} : Bool}
  {K.qualityEvidenceComplete(e, c, u) == False{} : Bool}

# Any unresolved claim is never complete.
law quality_incomplete_unresolved:
  for e: Nat
  for c: Nat
  for u: Nat
  for h: {Nat.is_ge(u, 1n) == True{} : Bool}
  {K.qualityEvidenceComplete(e, c, u) == False{} : Bool}

# A positive fully-checked zero-unresolved case is complete — the accept
# direction of the contract.
law quality_complete_accepts:
  for e: Nat
  for h: {Nat.is_ge(e, 1n) == True{} : Bool}
  {K.qualityEvidenceComplete(e, e, 0n) == True{} : Bool}

# The vision predicate is exactly: expected >= 1 AND checked == expected
# AND conformance.
law vision_complete_spec:
  for e: Nat
  for c: Nat
  for k: Bool
  {K.visionEvidenceComplete(e, c, k)
    == Bool.and(Nat.is_ge(e, 1n),
      Bool.and(Nat.is_eq(c, e), k)) : Bool}

# Vision completeness implies a positive expected count.
law vision_complete_positive:
  for e: Nat
  for c: Nat
  for k: Bool
  {K.implies(K.visionEvidenceComplete(e, c, k), Nat.is_ge(e, 1n))
    == True{} : Bool}

# Vision completeness implies exact coverage.
law vision_complete_covers:
  for e: Nat
  for c: Nat
  for k: Bool
  {K.implies(K.visionEvidenceComplete(e, c, k), Nat.is_eq(c, e))
    == True{} : Bool}

# Vision completeness implies conformance.
law vision_complete_conformance:
  for e: Nat
  for c: Nat
  for k: Bool
  {K.implies(K.visionEvidenceComplete(e, c, k), k) == True{} : Bool}

# A zero expected count is never vision-complete — no vacuous pass.
law vision_incomplete_no_expected:
  for c: Nat
  for k: Bool
  {K.visionEvidenceComplete(0n, c, k) == False{} : Bool}

# A coverage gap is never vision-complete.
law vision_incomplete_gap:
  for e: Nat
  for c: Nat
  for k: Bool
  for h: {Nat.is_eq(c, e) == False{} : Bool}
  {K.visionEvidenceComplete(e, c, k) == False{} : Bool}

# Absent conformance is never vision-complete.
law vision_incomplete_no_conformance:
  for e: Nat
  for c: Nat
  {K.visionEvidenceComplete(e, c, False{}) == False{} : Bool}

# A positive fully-checked conforming case is vision-complete — the accept
# direction of the contract.
law vision_complete_accepts:
  for e: Nat
  for h: {Nat.is_ge(e, 1n) == True{} : Bool}
  {K.visionEvidenceComplete(e, e, True{}) == True{} : Bool}

# ---------------------------------------------------------------------------
# Artifact identity + finalization gate.
# ---------------------------------------------------------------------------

# Identity matching is string equality.
law identity_spec:
  for e: String
  for a: String
  {K.identityMatches(e, a) == String.eq(a, e) : Bool}

# A matching attestation passes the identity check.
law identity_match:
  for e: String
  for a: String
  for h: {String.eq(a, e) == True{} : Bool}
  {K.identityMatches(e, a) == True{} : Bool}

# A mismatched attestation is rejected.
law identity_mismatch:
  for e: String
  for a: String
  for h: {String.eq(a, e) == False{} : Bool}
  {K.identityMatches(e, a) == False{} : Bool}

# An empty attestation is rejected whenever the expected identity is
# nonempty (the controller's invariant).
law identity_empty_actual:
  for e: String
  for h: {String.is_empty(e) == False{} : Bool}
  {K.identityMatches(e, "") == False{} : Bool}

# Finalization requires every stage complete AND the attested identity.
law may_finalize_spec:
  for s: K.PressStages
  for e: String
  for a: String
  {K.mayFinalize(s, e, a)
    == Bool.and(K.PressStages.complete(s), String.eq(a, e)) : Bool}

# Complete stages with a matching attestation may finalize.
law finalize_complete_and_matching:
  for e: String
  for a: String
  for h: {String.eq(a, e) == True{} : Bool}
  {K.mayFinalize(K.Stages{True{}, True{}, True{}, True{}, True{}, True{},
      True{}, True{}}, e, a)
    == True{} : Bool}

# A stale attestation is rejected even with every stage complete.
law finalize_stale_rejected:
  for e: String
  for a: String
  for h: {String.eq(a, e) == False{} : Bool}
  {K.mayFinalize(K.Stages{True{}, True{}, True{}, True{}, True{}, True{},
      True{}, True{}}, e, a)
    == False{} : Bool}

# A mismatched attestation is rejected regardless of stage completion —
# the general form of finalize_stale_rejected.
law finalize_mismatch_rejected:
  for s: K.PressStages
  for e: String
  for a: String
  for h: {String.eq(a, e) == False{} : Bool}
  {K.mayFinalize(s, e, a) == False{} : Bool}

# Any missing stage blocks finalization.
law finalize_needs_stages:
  for s: K.PressStages
  for e: String
  for a: String
  for h: {K.PressStages.complete(s) == False{} : Bool}
  {K.mayFinalize(s, e, a) == False{} : Bool}

# Finalization implies every stage completed (the converse direction the
# TS spec only states one way).
law finalize_all_stages:
  for s: K.PressStages
  for e: String
  for a: String
  {K.implies(K.mayFinalize(s, e, a), K.PressStages.complete(s))
    == True{} : Bool}

# Finalization implies the attestation matches the expected identity.
law finalize_attested:
  for s: K.PressStages
  for e: String
  for a: String
  {K.implies(K.mayFinalize(s, e, a), String.eq(a, e))
    == True{} : Bool}

# An empty attestation never finalizes against a nonempty expected identity.
law finalize_empty_attested:
  for s: K.PressStages
  for e: String
  for h: {String.is_empty(e) == False{} : Bool}
  {K.mayFinalize(s, e, "") == False{} : Bool}

# ---------------------------------------------------------------------------
# Endoskeletal desk laws — a frozen evidence item's seat is fixed by consent,
# freshness and form before any copy is written.
# ---------------------------------------------------------------------------

law material_text_read:
  for m: K.Material
  {K.Material.read(K.Material.text(m)) == m : K.Material}

law seat_text_read:
  for s: K.Seat
  {K.Seat.read(K.Seat.text(s)) == s : K.Seat}

law material_withheld_unprintable:
  for k: String
  for f: Bool
  for v: Bool
  {K.classify(k, False{}, f, v) == K.MHold{} : K.Material}

law material_withheld_stale:
  for k: String
  for v: Bool
  {K.classify(k, True{}, False{}, v) == K.MHold{} : K.Material}

law material_verbatim:
  for k: String
  {K.classify(k, True{}, True{}, True{}) == K.MVerbatim{} : K.Material}

law material_calendar:
  {K.classify("calendar", True{}, True{}, False{}) == K.MCalendar{} : K.Material}

law material_message_copy:
  {K.classify("message", True{}, True{}, False{}) == K.MCopy{} : K.Material}

law material_submission_copy:
  {K.classify("submission", True{}, True{}, False{}) == K.MCopy{} : K.Material}

law material_news_copy:
  {K.classify("news", True{}, True{}, False{}) == K.MCopy{} : K.Material}

law material_public_post_copy:
  {K.classify("public-post", True{}, True{}, False{}) == K.MCopy{} : K.Material}

law material_activity_copy:
  {K.classify("activity", True{}, True{}, False{}) == K.MCopy{} : K.Material}

law material_unknown_kind_held:
  {K.classify("other", True{}, True{}, False{}) == K.MHold{} : K.Material}

law seat_lead:
  {K.seat(K.MCopy{}, 0n) == K.SLead{} : K.Seat}

law seat_second:
  {K.seat(K.MCopy{}, 1n) == K.SSecond{} : K.Seat}

law seat_brief_third:
  {K.seat(K.MCopy{}, 2n) == K.SBrief{} : K.Seat}

law seat_brief_fourth:
  {K.seat(K.MCopy{}, 3n) == K.SBrief{} : K.Seat}

law seat_verbatim:
  for n: Nat
  {K.seat(K.MVerbatim{}, n) == K.SVerbatim{} : K.Seat}

law seat_calendar:
  for n: Nat
  {K.seat(K.MCalendar{}, n) == K.SCalendar{} : K.Seat}

law seat_held:
  for n: Nat
  {K.seat(K.MHold{}, n) == K.SHold{} : K.Seat}

law unknown_kind_never_sits:
  for n: Nat
  {K.seat(K.classify("other", True{}, True{}, False{}), n) == K.SHold{} : K.Seat}
