import Base
import ./kernel.bend as K

law no_owner_no_assignment:
  for authority: Bool
  for need: Nat
  for funds: Nat
  {K.ready(False{}, authority, need, funds) == False{} : Bool}

law money_does_not_confer_authority:
  for need: Nat
  for funds: Nat
  {K.ready(True{}, False{}, need, funds) == False{} : Bool}

law resources_must_cover_the_duty:
  for +need: Nat
  for +funds: Nat
  {K.ready(True{}, True{}, need, funds) == Nat.is_le(need, funds) : Bool}

law adoption_answers_the_recommendation:
  for reason: Bool
  for remedy: Bool
  {K.answered(True{}, reason, remedy) == True{} : Bool}

law deviation_needs_reason_and_remedy:
  for +reason: Bool
  for +remedy: Bool
  {K.answered(False{}, reason, remedy) == Bool.and(reason, remedy) : Bool}

law a_promise_is_not_delivery:
  for age: Nat
  for due: Nat
  for named: Bool
  for authority: Bool
  for need: Nat
  for funds: Nat
  {K.kept(False{}, age, due, named, authority, need, funds) == False{} : Bool}

law delivery_counts_through_the_deadline:
  for +age: Nat
  for +due: Nat
  {K.kept(True{}, age, due, True{}, True{}, 3n, 3n) == Nat.is_le(age, due) : Bool}

law upgrades_intersect_existing_permissions:
  for +prior: Bool
  for +first: Bool
  for +next: Bool
  {K.narrow(K.narrow(prior, first), next) == K.narrow(prior, Bool.and(first, next)) : Bool}

law new_capability_cannot_open_an_ungranted_action:
  for age: Nat
  for due: Nat
  for capable: Bool
  for named: Bool
  for authority: Bool
  for need: Nat
  for funds: Nat
  {K.mayAct(False{}, age, due, False{}, capable, named, authority, need, funds) == False{} : Bool}

law the_brake_holds_every_action:
  for age: Nat
  for due: Nat
  for prior: Bool
  for capable: Bool
  for named: Bool
  for authority: Bool
  for need: Nat
  for funds: Nat
  {K.mayAct(True{}, age, due, prior, capable, named, authority, need, funds) == False{} : Bool}

law outstanding_cases_may_start_only_before_the_deadline:
  for +age: Nat
  for +due: Nat
  {K.mayAct(False{}, age, due, True{}, True{}, True{}, True{}, 3n, 3n) == Nat.is_lt(age, due) : Bool}

law unfunded_flood_case_waits:
  {K.mayAct(False{}, 47n, 48n, True{}, True{}, True{}, True{}, 3n, 2n) == False{} : Bool}

law reversal_restores_the_prior_rule:
  for +prior: Bool
  for interim: Bool
  for remaining: Nat
  {K.step(K.Emergency{prior, interim}, True{}, remaining) == K.Stable{prior} : K.Policy}

law expiry_restores_the_prior_rule:
  for +prior: Bool
  for interim: Bool
  {K.step(K.Emergency{prior, interim}, False{}, 0n) == K.Stable{prior} : K.Policy}

law a_live_exception_stays_temporary:
  for +prior: Bool
  for +interim: Bool
  for remaining: Nat
  {K.step(K.Emergency{prior, interim}, False{}, 1n+remaining) == K.Emergency{prior, interim} : K.Policy}

law restoring_time_cannot_revive_a_reversed_exception:
  for +prior: Bool
  for interim: Bool
  for remaining: Nat
  for reverse: Bool
  for reset: Nat
  {K.step(K.step(K.Emergency{prior, interim}, True{}, remaining), reverse, reset) == K.Stable{prior} : K.Policy}

law reversal_reinstates_a_previously_enabled_waiver:
  {K.step(K.Emergency{True{}, False{}}, True{}, 2n) == K.Stable{True{}} : K.Policy}
