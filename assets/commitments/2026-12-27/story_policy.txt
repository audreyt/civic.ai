import Base
import ./kernel.bend as K

# Routing: a lock matters only after freshness has been established.
law stale_ignores:
  for locked: Bool
  for writable: Bool
  for reviewed: Bool
  {K.storyAction(False{}, locked, writable, reviewed) == "ignore" : String}

law fresh_locked_queues:
  for writable: Bool
  for reviewed: Bool
  {K.storyAction(True{}, True{}, writable, reviewed) == "queue" : String}

law fresh_unauthorized_queues:
  for reviewed: Bool
  {K.storyAction(True{}, False{}, False{}, reviewed) == "queue" : String}

law fresh_failed_review_queues:
  {K.storyAction(True{}, False{}, True{}, False{}) == "queue" : String}

law fresh_authorized_reviewed_merges:
  {K.storyAction(True{}, False{}, True{}, True{}) == "merge" : String}

# The first mismatch defeats credit, whatever the remaining checks say.
law failed_gates_no_credit:
  for issue: Bool
  for parent: Bool
  for request: Bool
  for bundle: Bool
  {K.canCredit(False{}, issue, parent, request, bundle) == False{} : Bool}

law wrong_issue_no_credit:
  for parent: Bool
  for request: Bool
  for bundle: Bool
  {K.canCredit(True{}, False{}, parent, request, bundle) == False{} : Bool}

law wrong_parent_no_credit:
  for request: Bool
  for bundle: Bool
  {K.canCredit(True{}, True{}, False{}, request, bundle) == False{} : Bool}

law wrong_request_no_credit:
  for bundle: Bool
  {K.canCredit(True{}, True{}, True{}, False{}, bundle) == False{} : Bool}

law wrong_bundle_no_credit:
  {K.canCredit(True{}, True{}, True{}, True{}, False{}) == False{} : Bool}

law exact_binding_can_credit:
  {K.canCredit(True{}, True{}, True{}, True{}, True{}) == True{} : Bool}

# One contributor at a time, including previously duplicated slots.
law absent_stays_absent:
  {K.uniqueStory(0n, 0n) == True{} : Bool}

law one_slot_allowed:
  for before: Nat
  {K.uniqueStory(before, 1n) == True{} : Bool}

law no_slot_loss:
  for prior: Nat
  {K.uniqueStory(1n+prior, 0n) == False{} : Bool}

law no_split:
  for before: Nat
  for more: Nat
  {K.uniqueStory(before, Nat.add(2n, more)) == False{} : Bool}

# Examples distinguish an appended update, a deletion and an initial split.
law split_one_to_three_rejected:
  {K.uniqueStory(1n, 3n) == False{} : Bool}

law split_three_to_four_rejected:
  {K.uniqueStory(3n, 4n) == False{} : Bool}

law split_four_to_five_rejected:
  {K.uniqueStory(4n, 5n) == False{} : Bool}

law deleting_owned_slot_rejected:
  {K.uniqueStory(1n, 0n) == False{} : Bool}

law initial_split_rejected:
  {K.uniqueStory(0n, 2n) == False{} : Bool}

# Coverage: compare the same attributed edit with and without a binding.
law attribution_is_required:
  for changed: Bool
  for reused: Bool
  for bound: Bool
  {K.revisionWritten(False{}, changed, reused, bound) == False{} : Bool}

law citation_only_never_clears:
  for reused: Bool
  for bound: Bool
  {K.revisionWritten(True{}, False{}, reused, bound) == False{} : Bool}

law paraphrase_cannot_clear_reused_link:
  {K.revisionWritten(True{}, True{}, True{}, False{}) == False{} : Bool}

law reported_revision_clears:
  {K.revisionWritten(True{}, True{}, True{}, True{}) == True{} : Bool}

law new_link_and_new_copy:
  for bound: Bool
  {K.revisionWritten(True{}, True{}, False{}, bound) == True{} : Bool}
