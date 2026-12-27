import Base
import ./kernel.bend as K

law unagreed_roll_cannot_speak:
  for size: Nat
  for rows: List<&2, K.Seat>
  {K.claim(False{}, size, rows) == False{} : Bool}

law empty_roll_cannot_speak:
  for rows: List<&2, K.Seat>
  {K.claim(True{}, 0n, rows) == False{} : Bool}

law missing_slot_holds:
  for n: Nat
  {K.covered(1n+n, Nil{}) == False{} : Bool}

law extra_slot_holds:
  for row: K.Seat
  for rest: List<&2, K.Seat>
  {K.covered(0n, row <> rest) == False{} : Bool}

law no_reply_is_not_support:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Absent{}, lang, src}}) == False{} : Bool}

law dissent_is_not_support:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Dissented{}, lang, src}}) == False{} : Bool}

law declining_is_not_support:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Declined{}, lang, src}}) == False{} : Bool}

law abstention_is_not_support:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Abstained{}, lang, src}}) == False{} : Bool}

law unknown_is_not_support:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Unclassified{}, lang, src}}) == False{} : Bool}

law yes_requires_language_and_source:
  for lang: Bool
  for src: Bool
  {K.counts(K.Filed{K.Note{K.Endorsed{}, lang, src}}) == Bool.and(lang, src) : Bool}

law challenge_suspends_prior_credit:
  for prior: K.Note
  {K.counts(K.Challenged{prior}) == False{} : Bool}

law correction_counts_only_replacement:
  for prior: K.Note
  for +replacement: K.Note
  {K.counts(K.Corrected{prior, replacement}) == K.counts(K.Filed{replacement}) : Bool}

# One documented yes discharges its own slot only. The tail is checked
# against one fewer expected seat, not accepted on the strength of that yes.
law one_yes_covers_one_slot:
  for +n: Nat
  for +slot: Nat
  for +rest: List<&2, K.Seat>
  {K.covered(1n+n, K.Seat{slot, K.Filed{K.Note{K.Endorsed{}, True{}, True{}}}} <> rest) == Bool.and(K.same(slot, n), K.covered(n, rest)) : Bool}

# Whatever the new front seat says, it cannot turn a held nonempty
# remainder into a unanimous roll. This applies again at every earlier seat.
law a_held_tail_cannot_be_outvoted:
  for +n: Nat
  for slot: Nat
  for reading: K.Reading
  for +rest: List<&2, K.Seat>
  {Bool.and(K.claim(True{}, 1n+1n+n, K.Seat{slot, reading} <> rest), Bool.not(K.claim(True{}, 1n+n, rest))) == False{} : Bool}

law duplicate_is_not_coverage:
  for +reading: K.Reading
  {K.claim(True{}, 2n, [K.Seat{1n, K.Filed{K.Note{K.Endorsed{}, True{}, True{}}}}, K.Seat{1n, reading}]) == False{} : Bool}

law flood_both_yes:
  {K.flood(1n, True{}, True{}) == True{} : Bool}

law flood_with_dissent:
  {K.flood(2n, True{}, True{}) == False{} : Bool}

law flood_yes_corrected_to_dissent:
  {K.flood(6n, True{}, True{}) == False{} : Bool}
