import Base
import ./kernel.bend as K

# The build record is evidence, not a grant.
law permit_production_pass:
  {K.manifest("production", "PASS", True{}) == K.Clear{} : K.Check}

law permit_dry_run:
  for verdict: String
  for closed: Bool
  {K.manifest("dry-run", verdict, closed) == K.BadMode{} : K.Check}

law permit_failed_verdict_first:
  for closed: Bool
  {K.manifest("production", "FAIL", closed) == K.BadMode{} : K.Check}

law permit_compile_cannot_grant:
  {K.manifest("production", "PASS", False{}) == K.NotClosed{} : K.Check}

law permit_future_denied:
  for stamp: String
  for h: Nat
  for m: Nat
  {K.fresh(stamp, K.Age{False{}, h, m}) == False{} : Bool}

law permit_compile_window:
  for h: Nat
  for +m: Nat
  {K.fresh("build", K.Age{True{}, h, m}) ==
    Bool.and(Nat.is_le(m, 60n), Bool.and(Nat.is_eq(h, 0n), Nat.is_le(m, 45n))) : Bool}

law permit_cutoff_window:
  for +h: Nat
  for +m: Nat
  {K.fresh("cutoff", K.Age{True{}, h, m}) ==
    Bool.and(Nat.is_le(m, 60n), Bool.or(Nat.is_lt(h, 1n),
      Bool.and(Nat.is_eq(h, 1n), Nat.is_eq(m, 0n)))) : Bool}

law permit_approval_window:
  for +h: Nat
  for +m: Nat
  {K.fresh("approval", K.Age{True{}, h, m}) ==
    Bool.and(Nat.is_le(m, 60n), Bool.or(Nat.is_lt(h, 72n),
      Bool.and(Nat.is_eq(h, 72n), Nat.is_eq(m, 0n)))) : Bool}

law permit_unknown_stamp:
  {K.fresh("", K.Age{True{}, 0n, 0n}) == False{} : Bool}

law permit_date_needs_today:
  for today: String
  for +target: String
  for item: String
  {Bool.or(Bool.not(K.dates(today, target, item)), K.exact(today, target)) == True{} : Bool}

law permit_date_needs_issue:
  for today: String
  for +target: String
  for item: String
  {Bool.or(Bool.not(K.dates(today, target, item)), K.exact(target, item)) == True{} : Bool}

law permit_schema_first:
  for scope: String
  for day: Bool
  for number: Bool
  for process: Bool
  for evidence: K.Evidence
  {K.fields(K.Target{False{}, scope, day, number, process}, evidence) == K.BadSchema{} : K.Check}

law permit_scope_first:
  for day: Bool
  for number: Bool
  for process: Bool
  for evidence: K.Evidence
  {K.fields(K.Target{True{}, "", day, number, process}, evidence) == K.BadScope{} : K.Check}

law permit_workflow_before_operator:
  for evidence: K.Evidence
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, False{}}, evidence) == K.BadProcess{} : K.Check}

law permit_source_before_mode:
  for rule: K.PinRule
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{True{}, True{}, False{}, rule}) == K.BadSource{} : K.Check}

law permit_requires_boolean_flag:
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{True{}, True{}, True{}, K.InvalidFlag{}}) == K.BadFlag{} : K.Check}

law permit_fields_complete:
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{True{}, True{}, True{}, K.Pinned{}}) == K.Clear{} : K.Check}

law permit_only_named_operators:
  for +name: String
  {K.operator(name) == Bool.or(String.eq(name, "keeper"), String.eq(name, "delegate")) : Bool}

law permit_explicit_unseen:
  for pin: String
  for actual: String
  {K.accepts(K.Unseen{}, pin, actual) == True{} : Bool}

law permit_missing_pin:
  for actual: String
  {K.accepts(K.Pinned{}, "", actual) == False{} : Bool}

law permit_requires_matching_pin:
  for +pin: String
  for actual: String
  {K.accepts(K.Pinned{}, pin, actual) ==
    Bool.and(Bool.not(String.is_empty(pin)), String.eq(actual, pin)) : Bool}

law permit_pinned:
  {K.accepts(K.Pinned{}, "v7", "v7") == True{} : Bool}

# Register admission and the independent owner veto.
law arm_unterminated_denied:
  for standing: Nat
  for duplicate: Bool
  {K.arm(False{}, standing, duplicate) == K.Malformed{} : K.Admission}

law arm_no_forward_denied:
  for duplicate: Bool
  {K.arm(True{}, 0n, duplicate) == K.BadStandingCount{} : K.Admission}

law arm_multiple_forward_denied:
  for extra: Nat
  for duplicate: Bool
  {K.arm(True{}, Nat.add(2n, extra), duplicate) == K.BadStandingCount{} : K.Admission}

law arm_duplicate_denied:
  {K.arm(True{}, 1n, True{}) == K.Duplicate{} : K.Admission}

law arm_one_forward:
  {K.arm(True{}, 1n, False{}) == K.Append{} : K.Admission}

law owner_hold_blocks:
  for link: Bool
  {K.owner_clear(True{}, link) == False{} : Bool}

law owner_link_blocks:
  {K.owner_clear(False{}, True{}) == False{} : Bool}

law owner_no_hold:
  {K.owner_clear(False{}, False{}) == True{} : Bool}

# No pass on a label alone. Quantify over every report on the other side.
law review_complete:
  {K.review(K.Support{"PASS", 2n, 2n, 0n}, K.Inspection{"PASS", 1n, 1n, True{}}) == True{} : Bool}

law review_cannot_skip_support:
  for expected: Nat
  for checked: Nat
  for unresolved: Nat
  for inspection: K.Inspection
  {K.review(K.Support{"", expected, checked, unresolved}, inspection) == False{} : Bool}

law review_requires_vision:
  for support: K.Support
  for verdict: String
  for +expected: Nat
  for checked: Nat
  for conforms: Bool
  {Bool.or(Bool.not(K.review(support, K.Inspection{verdict, expected, checked, conforms})),
    Bool.and(String.eq(verdict, "PASS"), Bool.and(Nat.is_ge(expected, 1n),
      Bool.and(Nat.is_eq(checked, expected), conforms)))) == True{} : Bool}

law review_requires_support:
  for verdict: String
  for +expected: Nat
  for checked: Nat
  for unresolved: Nat
  for inspection: K.Inspection
  {Bool.or(Bool.not(K.review(K.Support{verdict, expected, checked, unresolved}, inspection)),
    Bool.and(String.eq(verdict, "PASS"), Bool.and(Nat.is_ge(expected, 1n),
      Bool.and(Nat.is_eq(checked, expected), Nat.is_eq(unresolved, 0n))))) == True{} : Bool}

law binding_needs_qa:
  for +qa: String
  for +reviewed: String
  for final: String
  {Bool.or(Bool.not(K.bound(K.Versions{qa, reviewed, final})), Bool.not(String.is_empty(qa))) == True{} : Bool}

law binding_needs_both:
  for +qa: String
  for +reviewed: String
  for final: String
  {Bool.or(Bool.not(K.bound(K.Versions{qa, reviewed, final})),
    Bool.and(String.eq(final, reviewed), String.eq(qa, reviewed))) == True{} : Bool}

law finish_no_qa:
  for stages: K.Stages
  for reviewed: String
  for final: String
  {K.finish(stages, K.Versions{"", reviewed, final}) == K.Stale{} : K.Finish}

law finish_foreign:
  for stages: K.Stages
  for +qa: String
  for reviewed: String
  for +final: String
  for h: {K.bound(K.Versions{qa, reviewed, final}) == False{} : Bool}
  {K.finish(stages, K.Versions{qa, reviewed, final}) == K.Stale{} : K.Finish}

law finish_incomplete:
  {K.finish(K.Stages{True{}, True{}, True{}, True{}, True{}, True{}, False{}, True{}},
    K.Versions{"v7", "v7", "v7"}) == K.Denied{} : K.Finish}

law finish_bound:
  {K.finish(K.Stages{True{}, True{}, True{}, True{}, True{}, True{}, True{}, True{}},
    K.Versions{"v7", "v7", "v7"}) == K.FinishReady{} : K.Finish}

# Additional checks: adjacent refusals, a fully scoped waiver and boundary cases.
law date_precedes_number:
  for number: Bool
  for process: Bool
  for evidence: K.Evidence
  {K.fields(K.Target{True{}, "single-item-v1", False{}, number, process}, evidence) == K.BadDate{} : K.Check}

law number_precedes_process:
  for process: Bool
  for evidence: K.Evidence
  {K.fields(K.Target{True{}, "single-item-v1", True{}, False{}, process}, evidence) == K.BadNumber{} : K.Check}

law approver_precedes_time:
  for at: Bool
  for source: Bool
  for rule: K.PinRule
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{False{}, at, source, rule}) == K.MissingApprover{} : K.Check}

law time_precedes_source:
  for source: Bool
  for rule: K.PinRule
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{True{}, False{}, source, rule}) == K.MissingTime{} : K.Check}

law valid_unseen_record:
  {K.fields(K.Target{True{}, "single-item-v1", True{}, True{}, True{}},
    K.Evidence{True{}, True{}, True{}, K.Unseen{}}) == K.Clear{} : K.Check}

law malformed_flag_cannot_bind:
  for pin: String
  for actual: String
  {K.accepts(K.InvalidFlag{}, pin, actual) == False{} : Bool}

law pin_rejects_replacement:
  {K.accepts(K.Pinned{}, "v7", "v8") == False{} : Bool}

law replacement_is_stale:
  for stages: K.Stages
  {K.finish(stages, K.Versions{"v7", "v7", "v8"}) == K.Stale{} : K.Finish}

law approval_last_instant:
  {K.fresh("approval", K.Age{True{}, 72n, 0n}) == True{} : Bool}

law approval_expired:
  {K.fresh("approval", K.Age{True{}, 72n, 1n}) == False{} : Bool}

law rounded_remainder:
  {K.fresh("cutoff", K.Age{True{}, 0n, 60n}) == True{} : Bool}

law invalid_remainder:
  {K.fresh("cutoff", K.Age{True{}, 0n, 61n}) == False{} : Bool}
