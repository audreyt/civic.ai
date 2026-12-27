import Base
import ./kernel.bend as K

# Both groups, both arrival orders. Compare each endorsement to the agenda,
# not just to the other endorsement.
law renters_first:
  for +v: Nat
  for +r: Nat
  for +o: Nat
  {K.joint(v, K.Return{True{}, True{}, K.Endorse{K.Renters{}, r}, K.Endorse{K.Owners{}, o}}) == Bool.and(Nat.is_eq(r, v), Nat.is_eq(o, v)) : Bool}

law owners_first:
  for +v: Nat
  for +o: Nat
  for +r: Nat
  {K.joint(v, K.Return{True{}, True{}, K.Endorse{K.Owners{}, o}, K.Endorse{K.Renters{}, r}}) == Bool.and(Nat.is_eq(o, v), Nat.is_eq(r, v)) : Bool}

law matching_endorsements_count:
  for +v: Nat
  {K.joint(v, K.Return{True{}, True{}, K.Endorse{K.Owners{}, v}, K.Endorse{K.Renters{}, v}}) == True{} : Bool}

law one_group_cannot_sign_twice:
  for v: Nat
  for +group: K.Group
  for x: Nat
  for y: Nat
  {K.joint(v, K.Return{True{}, True{}, K.Endorse{group, x}, K.Endorse{group, y}}) == False{} : Bool}

law silent_first:
  for v: Nat
  for other: K.Reply
  {K.joint(v, K.Return{True{}, True{}, K.Silent{}, other}) == False{} : Bool}

law silent_second:
  for v: Nat
  for other: K.Reply
  {K.joint(v, K.Return{True{}, True{}, other, K.Silent{}}) == False{} : Bool}

law opposition_first:
  for v: Nat
  for other: K.Reply
  {K.joint(v, K.Return{True{}, True{}, K.Oppose{}, other}) == False{} : Bool}

law opposition_second:
  for v: Nat
  for other: K.Reply
  {K.joint(v, K.Return{True{}, True{}, other, K.Oppose{}}) == False{} : Bool}

# Even changing the remaining replies cannot rescue a narrowed roll.
law dropping_renters_earns_nothing:
  for v: Nat
  for owners: Bool
  for a: K.Reply
  for b: K.Reply
  {K.joint(v, K.Return{False{}, owners, a, b}) == False{} : Bool}

law dropping_owners_earns_nothing:
  for v: Nat
  for renters: Bool
  for a: K.Reply
  for b: K.Reply
  {K.joint(v, K.Return{renters, False{}, a, b}) == False{} : Bool}

law flood_shared_remedy:
  {K.flood(True{}, True{}, 1n) == True{} : Bool}

law flood_copied_signature:
  {K.flood(True{}, False{}, 1n) == False{} : Bool}

law agreement_on_another_plan:
  {K.joint(1n, K.Return{True{}, True{}, K.Endorse{K.Renters{}, 2n}, K.Endorse{K.Owners{}, 2n}}) == False{} : Bool}

# Federation is not a channel for individual records.
law local_veto:
  for peer: Bool
  for item: K.Material
  {K.federate(False{}, peer, item) == K.Withhold{} : K.Signal}

law expired_peer:
  for item: K.Material
  {K.federate(True{}, False{}, item) == K.Withhold{} : K.Signal}

law warn_peers:
  {K.federate(True{}, True{}, K.ScamPattern{}) == K.ScamWarning{} : K.Signal}

law files_stay_local:
  {K.federate(True{}, True{}, K.CaseFile{}) == K.Withhold{} : K.Signal}

law contacts_stay_local:
  {K.federate(True{}, True{}, K.Contact{}) == K.Withhold{} : K.Signal}

law unknown_stays_local:
  {K.federate(True{}, True{}, K.Unclassified{}) == K.Withhold{} : K.Signal}

# A private transfer needs a choice, authority, and evidence at destination.
law no_forced_move:
  for authorised: Bool
  for result: K.Recovery
  {K.portable(False{}, authorised, result) == False{} : Bool}

law choice_alone_is_not_authority:
  for result: K.Recovery
  {K.portable(True{}, False{}, result) == False{} : Bool}

law all_three_must_survive:
  for +file: Bool
  for +consents: Bool
  for +contacts: Bool
  {K.portable(True{}, True{}, K.Recovery{file, consents, contacts}) == Bool.and(file, Bool.and(consents, contacts)) : Bool}

law chosen_handover_works:
  {K.portable(True{}, True{}, K.Recovery{True{}, True{}, True{}}) == True{} : Bool}

law unchanged_register_is_comparable:
  {K.series(K.Round{1n,[1n,2n]}, K.Round{1n,[1n,2n]}) == K.Comparable{} : K.Series}

law smaller_register_cannot_reuse_version:
  {K.series(K.Round{1n,[1n,2n]}, K.Round{1n,[1n]}) == K.InvalidRound{} : K.Series}

law equal_headcounts_can_hide_a_replacement:
  {K.series(K.Round{1n,[1n,2n]}, K.Round{1n,[1n,3n]}) == K.InvalidRound{} : K.Series}

law changed_register_starts_a_new_series:
  {K.series(K.Round{1n,[1n,2n]}, K.Round{2n,[1n]}) == K.NewSeries{} : K.Series}

law old_version_cannot_restart_a_series:
  {K.series(K.Round{2n,[1n]}, K.Round{1n,[1n,2n]}) == K.InvalidRound{} : K.Series}
