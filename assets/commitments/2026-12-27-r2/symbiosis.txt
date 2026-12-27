import Base
import ./kernel.bend as K

law sunset_stops_every_act:
  for elapsed: Nat
  for relief: Bool
  for room: Bool
  {K.act(Nat.add(6n, elapsed), relief, room) == False{} : Bool}

law no_expansion:
  for weeks: Nat
  for room: Bool
  {K.act(weeks, False{}, room) == False{} : Bool}

law cap_stops_relief:
  for weeks: Nat
  {K.act(weeks, True{}, False{}) == False{} : Bool}

law relief_window:
  for +weeks: Nat
  {K.act(weeks, True{}, True{}) == Nat.is_lt(weeks, 6n) : Bool}

law histories_block_export:
  for docket: K.Docket
  for rows: List<&2, K.Receipt>
  {K.ready(True{}, docket, rows) == False{} : Bool}

law empty_docket:
  {K.ready(False{}, K.Docket{0n, False{}}, Nil{}) == True{} : Bool}

law surplus_receipt:
  for row: K.Receipt
  for rest: List<&2, K.Receipt>
  {K.ready(False{}, K.Docket{0n, False{}}, row <> rest) == False{} : Bool}

law missing_receipt:
  for n: Nat
  {K.ready(False{}, K.Docket{1n+n, False{}}, Nil{}) == False{} : Bool}

law check_the_entire_docket:
  for +n: Nat
  for +rows: List<&2, K.Receipt>
  {K.ready(False{}, K.Docket{n, False{}}, rows) == K.reconcile(n, rows) : Bool}

law appeal_adds_one_duty:
  for +n: Nat
  for +rows: List<&2, K.Receipt>
  {K.ready(False{}, K.Docket{n, True{}}, rows) ==
    K.ready(False{}, K.Docket{1n+n, False{}}, rows) : Bool}

# The four possible claims about the newest duty. A single valid outcome
# covers only its own slot, and only if the entire earlier docket passes.
law neither_fails:
  for n: Nat
  for slot: Nat
  for rest: List<&2, K.Receipt>
  {K.reconcile(1n+n, K.Receipt{slot, False{}, False{}} <> rest) == False{} : Bool}

law both_fail:
  for n: Nat
  for slot: Nat
  for rest: List<&2, K.Receipt>
  {K.reconcile(1n+n, K.Receipt{slot, True{}, True{}} <> rest) == False{} : Bool}

law handover_step:
  for +n: Nat
  for +slot: Nat
  for +rest: List<&2, K.Receipt>
  {K.reconcile(1n+n, K.Receipt{slot, True{}, False{}} <> rest) ==
    Bool.and(Nat.is_eq(slot, n), K.reconcile(n, rest)) : Bool}

law resolution_step:
  for +n: Nat
  for +slot: Nat
  for +rest: List<&2, K.Receipt>
  {K.reconcile(1n+n, K.Receipt{slot, False{}, True{}} <> rest) ==
    Bool.and(Nat.is_eq(slot, n), K.reconcile(n, rest)) : Bool}

law settling_appeal_preserves_earlier_duties:
  for +n: Nat
  for +handed: Bool
  for +rest: List<&2, K.Receipt>
  {K.ready(False{}, K.Docket{n, True{}},
    K.Receipt{n, handed, Bool.not(handed)} <> rest) ==
    K.ready(False{}, K.Docket{n, False{}}, rest) : Bool}

law previous_slot_cannot_take_appeal:
  for +n: Nat
  for rest: List<&2, K.Receipt>
  {K.ready(False{}, K.Docket{1n+n, True{}},
    K.Receipt{n, True{}, False{}} <> rest) == False{} : Bool}

law switch_off:
  {K.act(6n, True{}, True{}) == False{} : Bool}

law old_manifest_fails:
  {K.ready(False{}, K.Docket{1n, True{}}, [K.Receipt{0n, False{}, True{}}]) == False{} : Bool}

law appeal_received:
  {K.flood(1n, True{}, False{}) == True{} : Bool}

law duplicate_hides_appeal:
  {K.flood(0n, True{}, False{}) == False{} : Bool}

law appeal_counted_twice:
  {K.flood(1n, True{}, True{}) == False{} : Bool}
