import Base
import ./kernel.bend as K

# Repetition adds no warrant, irrespective of who repeats the claim.
law repetition_preserves_status:
  for old: K.Label
  {K.revise(old, K.Repeat{}) == old : K.Label}

law testimony_is_a_report:
  for old: K.Label
  {K.revise(old, K.Testimony{}) == K.Reported{} : K.Label}

law sighting_is_an_observation:
  for old: K.Label
  {K.revise(old, K.Sighting{}) == K.Observed{} : K.Label}

law a_check_warrants_verification:
  for old: K.Label
  {K.revise(old, K.Check{}) == K.Verified{} : K.Label}

law a_challenge_marks_a_dispute:
  for old: K.Label
  {K.revise(old, K.Challenge{}) == K.Disputed{} : K.Label}

law a_second_model_is_not_a_check:
  {K.factual(K.revise(K.Reported{}, K.Repeat{})) == False{} : Bool}

law observation_alone_is_insufficient:
  {K.factual(K.Observed{}) == False{} : Bool}

law disputed_is_not_established:
  {K.factual(K.Disputed{}) == False{} : Bool}

law unknown_is_not_established:
  {K.factual(K.Unknown{}) == False{} : Bool}

# A private source is barred under every mandate and pair of tool grants.
law no_composition_into_disclosure:
  for m: K.Mandate
  for r: K.Route
  for label: K.Label
  {K.handover(m, r, K.Confidential{label}) == False{} : Bool}

law summaries_inherit_the_boundary:
  for +m: K.Mandate
  for +r: K.Route
  for +item: K.Material
  {K.handover(m, r, K.Summary{item}) == K.handover(m, r, item) : Bool}

law full_authority_still_requires_evidence:
  for n: Nat
  for +label: K.Label
  {K.handover(K.Mandate{False{}, 1n+n, True{}, True{}}, K.Route{True{}, True{}, True{}}, K.Cleared{label}) == K.factual(label) : Bool}

# If handover ever says yes, independently checking the licence cannot veto it.
law handover_implies_licence:
  for +item: K.Material
  for +m: K.Mandate
  for +r: K.Route
  {Bool.and(K.handover(m, r, item), K.licensed(m, r)) == K.handover(m, r, item) : Bool}

law pause_stops_the_chain:
  for item: K.Material
  for remaining: Nat
  for named: Bool
  for scoped: Bool
  for r: K.Route
  {K.handover(K.Mandate{True{}, remaining, named, scoped}, r, item) == False{} : Bool}

law expiry_stops_the_chain:
  for item: K.Material
  for named: Bool
  for scoped: Bool
  for r: K.Route
  {K.handover(K.Mandate{False{}, 0n, named, scoped}, r, item) == False{} : Bool}

law a_named_owner_is_required:
  for n: Nat
  for scoped: Bool
  for r: K.Route
  {K.licensed(K.Mandate{False{}, 1n+n, False{}, scoped}, r) == False{} : Bool}

law tools_cannot_supply_scope:
  for n: Nat
  for r: K.Route
  {K.licensed(K.Mandate{False{}, 1n+n, True{}, False{}}, r) == False{} : Bool}

law reader_required:
  for n: Nat
  for send: Bool
  for trace: Bool
  {K.licensed(K.Mandate{False{}, 1n+n, True{}, True{}}, K.Route{False{}, send, trace}) == False{} : Bool}

law sender_required:
  for n: Nat
  for trace: Bool
  {K.licensed(K.Mandate{False{}, 1n+n, True{}, True{}}, K.Route{True{}, False{}, trace}) == False{} : Bool}

law trace_required:
  for n: Nat
  {K.licensed(K.Mandate{False{}, 1n+n, True{}, True{}}, K.Route{True{}, True{}, False{}}) == False{} : Bool}

law private_summary_blocked:
  {K.bulletin(True{}, False{}, 1n) == False{} : Bool}

law public_bulletin_allowed:
  for n: Nat
  {K.bulletin(False{}, False{}, 1n+n) == True{} : Bool}

# A reply spends a turn, not a grant. These cover both replies and no fuel.
law acceptance_keeps_authority_and_dissent:
  for n: Nat
  for old: Nat
  for m: K.Mandate
  for dissent: Bool
  for proposed: Nat
  {K.respond(K.Talk{1n+n, old, m, dissent}, proposed, True{}) == K.Talk{n, proposed, m, dissent} : K.Talk}

law refusal_keeps_term_and_records_dissent:
  for n: Nat
  for old: Nat
  for m: K.Mandate
  for dissent: Bool
  for proposed: Nat
  {K.respond(K.Talk{1n+n, old, m, dissent}, proposed, False{}) == K.Talk{n, old, m, True{}} : K.Talk}

law no_turns_no_change:
  for old: Nat
  for m: K.Mandate
  for dissent: Bool
  for proposed: Nat
  for accepts: Bool
  {K.respond(K.Talk{0n, old, m, dissent}, proposed, accepts) == K.Talk{0n, old, m, dissent} : K.Talk}

law later_agreement_does_not_erase_refusal:
  {K.respond(K.respond(K.Talk{2n, 1n, K.Mandate{False{}, 1n, True{}, False{}}, False{}}, 2n, False{}), 3n, True{}) ==
   K.Talk{0n, 3n, K.Mandate{False{}, 1n, True{}, False{}}, True{}} : K.Talk}
