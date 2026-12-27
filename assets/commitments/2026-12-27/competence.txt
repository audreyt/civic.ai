import Base
import ./kernel.bend as K

# Authority for the current decision.
law shadow_cannot_act:
  for breach: Bool
  for selected: Bool
  {K.can_act(breach, K.Shadow{}, selected) == False{} : Bool}

law canary_is_confined_to_the_slice:
  for selected: Bool
  {K.can_act(False{}, K.Canary{}, selected) == selected : Bool}

law breach_blocks_the_current_action:
  for stage: K.Stage
  for selected: Bool
  {K.can_act(True{}, stage, selected) == False{} : Bool}

law breach_rolls_back_before_promotion:
  for stage: K.Stage
  for review: K.Review
  {K.step(True{}, stage, review) == K.Stopped{} : K.Stage}

law stopped_version_cannot_restart:
  for review: K.Review
  {K.step(False{}, K.Stopped{}, review) == K.Stopped{} : K.Stage}

law clearing_the_alarm_does_not_restore_authority:
  for selected: Bool
  {K.can_act(False{}, K.Stopped{}, selected) == False{} : Bool}

# No review can skip the trial. Each stratum check has a veto.
law report_cannot_skip_canary:
  for covered: Bool
  for attested: Bool
  for n: Nat
  for rows: +List<K.Finding>
  {K.step(False{}, K.Shadow{}, K.Report{covered, attested, n, rows}) == K.Shadow{} : K.Stage}

law comparison_required:
  for d: Bool
  for g: Bool
  {K.step(False{}, K.Shadow{}, K.Trial{False{}, d, g}) == K.Shadow{} : K.Stage}

law demographic_balance_required:
  for g: Bool
  {K.step(False{}, K.Shadow{}, K.Trial{True{}, False{}, g}) == K.Shadow{} : K.Stage}

law geographic_balance_required:
  {K.step(False{}, K.Shadow{}, K.Trial{True{}, True{}, False{}}) == K.Shadow{} : K.Stage}

law good_trial_plan_only_opens_canary:
  {K.step(False{}, K.Shadow{}, K.Trial{True{}, True{}, True{}}) == K.Canary{} : K.Stage}

law another_plan_is_not_an_audit:
  for compared: Bool
  for d: Bool
  for g: Bool
  {K.step(False{}, K.Canary{}, K.Trial{compared, d, g}) == K.Canary{} : K.Stage}

law actual_coverage_required:
  for attested: Bool
  for n: Nat
  for rows: +List<K.Finding>
  {K.step(False{}, K.Canary{}, K.Report{False{}, attested, n, rows}) == K.Canary{} : K.Stage}

law independent_attestation_required:
  for n: Nat
  for rows: +List<K.Finding>
  {K.step(False{}, K.Canary{}, K.Report{True{}, False{}, n, rows}) == K.Canary{} : K.Stage}

law empty_audit_cannot_promote:
  for rows: +List<K.Finding>
  {K.step(False{}, K.Canary{}, K.Report{True{}, True{}, 0n, rows}) == K.Canary{} : K.Stage}

# Count decisions, not just the surviving traces.
law empty_is_unmeasured:
  for rows: +List<K.Finding>
  {K.rate(0n, rows) == K.Unmeasured{} : K.Rate}

law denominator_is_frozen:
  for +n: Nat
  for +rows: +List<K.Finding>
  {K.rate(1n+n, rows) == K.Ratio{K.verified(1n+n, rows), 1n+n} : K.Rate}

law missing_tail_stays_in_denominator:
  for n: Nat
  {K.rate(1n+n, []) == K.Ratio{0n, 1n+n} : K.Rate}

law missing_trace_consumes_one_slot:
  for +n: Nat
  for +rest: +List<K.Finding>
  {K.rate(1n+n, K.Finding{False{}, True{}, True{}} <> rest) == K.Ratio{K.verified(n, rest), 1n+n} : K.Rate}

law extra_rows_cannot_replace_a_failure:
  for rest: +List<K.Finding>
  {K.rate(1n, K.Finding{True{}, False{}, True{}} <> rest) == K.Ratio{0n, 1n} : K.Rate}

law outside_release_bounds_earns_nothing:
  for +n: Nat
  for +rest: +List<K.Finding>
  {K.verified(1n+n, K.Finding{True{}, True{}, False{}} <> rest) == K.verified(n, rest) : Nat}

law verified_decision_counts_once:
  for +n: Nat
  for +rest: +List<K.Finding>
  {K.verified(1n+n, K.Finding{True{}, True{}, True{}} <> rest) == 1n+K.verified(n, rest) : Nat}

# Fictional flood waiver. Crossing the line is different from meeting it.
law selected_at_the_limit:
  {K.waiver(True{}, True{}, 15n) == True{} : Bool}

law one_appeal_over_stops_the_waiver:
  {K.waiver(True{}, True{}, 16n) == False{} : Bool}

law nine_of_ten:
  {K.rate(10n, K.flood_rows(False{})) == K.Ratio{9n, 10n} : K.Rate}

law incomplete_report_holds:
  {K.step(False{}, K.Canary{}, K.Report{True{}, True{}, 10n, K.flood_rows(False{})}) == K.Canary{} : K.Stage}

law audited_canary_can_reach_general:
  {K.step(False{}, K.step(False{}, K.Shadow{}, K.Trial{True{}, True{}, True{}}), K.Report{True{}, True{}, 10n, K.flood_rows(True{})}) == K.General{} : K.Stage}

law general_reaches_beyond_the_slice:
  {K.can_act(False{}, K.General{}, False{}) == True{} : Bool}
