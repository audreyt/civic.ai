import Base
import ./kernel.bend as K

law invalidation_is_absorbing:
  for c: Bool
  for s: Bool
  for v: Bool
  {K.retain(False{}, c, s, v) == False{} : Bool}

law withdrawal_overrides_approval:
  for s: Bool
  for v: Bool
  for passed: Bool
  for keeper: Bool
  {K.confirm(True{}, False{}, s, v, passed, keeper) == False{} : Bool}

law scope_change_requires_restaging:
  for v: Bool
  for p: Bool
  for k: Bool
  {K.confirm(True{}, True{}, False{}, v, p, k) == False{} : Bool}

law old_proof_cannot_cover_new_bytes:
  for p: Bool
  for k: Bool
  {K.confirm(True{}, True{}, True{}, False{}, p, k) == False{} : Bool}

law gates_and_keeper_both_required:
  for +p: Bool
  for +k: Bool
  {K.confirm(True{}, True{}, True{}, True{}, p, k) == Bool.and(p, k) : Bool}

law regrant_does_not_revive_old_ticket:
  {K.revisit(False{}, True{}) == False{} : Bool}

law late_withdrawal_blocks:
  {K.revisit(True{}, False{}) == False{} : Bool}

law intact_ticket_can_pass:
  {K.revisit(True{}, True{}) == True{} : Bool}
