import Base
import ./kernel.bend as K

law appeal_interrupts:
  for uncertain: Bool
  {K.automatic(uncertain, True{}) == False{} : Bool}

law clear_appeal_gets_a_caseworker:
  {K.route(False{}, True{}) == K.Caseworker{} : K.Route}

law uncertainty_gets_bilingual_review:
  for appeal: Bool
  {K.route(True{}, appeal) == K.Bilingual{} : K.Route}

law uncertainty_holds_automation:
  for appeal: Bool
  {K.automatic(True{}, appeal) == False{} : Bool}

law clear_uncontested_claim_can_proceed:
  {K.automatic(False{}, False{}) == True{} : Bool}

law decision_required:
  for challenge: Bool
  for reply: Bool
  for repair: K.Repair
  {K.complete(K.History{False{}, challenge, reply}, repair) == False{} : Bool}

law challenge_required:
  for reply: Bool
  for repair: K.Repair
  {K.complete(K.History{True{}, False{}, reply}, repair) == False{} : Bool}

law reply_required:
  for repair: K.Repair
  {K.complete(K.History{True{}, True{}, False{}}, repair) == False{} : Bool}

law missing_incident:
  for remedy: Nat
  for test: Nat
  {K.linked(0n, remedy, test) == False{} : Bool}

law missing_remedy:
  for incident: Nat
  for test: Nat
  {K.linked(incident, 0n, test) == False{} : Bool}

law reply_without_regression_is_incomplete:
  for incident: Nat
  for remedy: Nat
  {K.complete(K.History{True{}, True{}, True{}}, K.Repair{incident, remedy, 0n}) == False{} : Bool}

law matching_records_complete_the_repair:
  for +n: Nat
  {K.complete(K.History{True{}, True{}, True{}}, K.Repair{1n+n, 1n+n, 1n+n}) == True{} : Bool}

law another_incidents_remedy_does_not_count:
  {K.linked(2n, 1n, 2n) == False{} : Bool}

law another_incidents_test_does_not_count:
  {K.revision(K.History{True{}, True{}, True{}}, K.Repair{2n, 2n, 3n}, True{}) == False{} : Bool}

law failed_regression_blocks_revision:
  for history: K.History
  for repair: K.Repair
  {K.revision(history, repair, False{}) == False{} : Bool}

law passing_still_requires_a_complete_record:
  for +history: K.History
  for +repair: K.Repair
  {K.revision(history, repair, True{}) == K.complete(history, repair) : Bool}

law closure_cannot_change_credit:
  for +improved: Bool
  for +accountable: Bool
  for +independent: Bool
  {K.credit(K.Feedback{True{}, improved, accountable, independent}) == K.credit(K.Feedback{False{}, improved, accountable, independent}) : Bool}

law no_positive_report:
  for closed: Bool
  for accountable: Bool
  for independent: Bool
  {K.credit(K.Feedback{closed, False{}, accountable, independent}) == False{} : Bool}

law no_accountable_source:
  for closed: Bool
  for independent: Bool
  {K.credit(K.Feedback{closed, True{}, False{}, independent}) == False{} : Bool}

law sentiment_alone_earns_nothing:
  {K.credit(K.Feedback{True{}, True{}, True{}, False{}}) == False{} : Bool}

law supported_report_counts:
  for closed: Bool
  {K.credit(K.Feedback{closed, True{}, True{}, True{}}) == True{} : Bool}

law missing_original_version_holds_repair:
  for h: K.History
  for r: K.Repair
  for passed: Bool
  for a: Nat
  for c: Nat
  for t: Nat
  {K.checked_revision(h, r, passed, K.Versions{0n,a,c,t}) == False{} : Bool}

law another_rules_appeal_does_not_count:
  {K.checked_revision(K.History{True{},True{},True{}}, K.Repair{2n,2n,2n}, True{}, K.Versions{1n,3n,2n,2n}) == False{} : Bool}

law another_versions_passing_test_does_not_count:
  {K.checked_revision(K.History{True{},True{},True{}}, K.Repair{2n,2n,2n}, True{}, K.Versions{1n,1n,2n,1n}) == False{} : Bool}

law tested_repair_of_the_applied_rule_counts:
  {K.checked_revision(K.History{True{},True{},True{}}, K.Repair{2n,2n,2n}, True{}, K.Versions{1n,1n,2n,2n}) == True{} : Bool}
