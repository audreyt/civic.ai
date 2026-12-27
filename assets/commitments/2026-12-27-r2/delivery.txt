import Base
import ./kernel.bend as K

law payload_empty_incomplete:
  {K.allSent(K.EmptyBatch{}) == False{} : Bool}

law payload_sent_first:
  {K.observe(K.EmptyBatch{}, True{}) == K.SentBatch{} : K.Batch}

law payload_sent_again:
  {K.observe(K.SentBatch{}, True{}) == K.SentBatch{} : K.Batch}

law payload_failure_absorbs:
  for sent: Bool
  {K.observe(K.BrokenBatch{}, sent) == K.BrokenBatch{} : K.Batch}

law payload_non_sent:
  for batch: K.Batch
  {K.observe(batch, False{}) == K.BrokenBatch{} : K.Batch}

law payload_bad_incomplete:
  {K.allSent(K.BrokenBatch{}) == False{} : Bool}

law platform_gateway:
  for batch: K.Batch
  {K.exceptionalAttempt(K.PartialFailure{True{}, True{}, True{}}, K.AuthoritativeHandler{}, batch) == True{} : Bool}

law platform_claim_with_suffix:
  for tail: List<&2, K.Fragment>
  {K.exceptionalAttempt(K.PartialFailure{True{}, True{}, True{}},
    K.ClientReport{Con{K.ClaimLoss{}, tail}}, K.SentBatch{}) == True{} : Bool}

law platform_embedded_claim_rejected:
  for tail: List<&2, K.Fragment>
  for batch: K.Batch
  {K.reportSupportsAttempt(K.ClientReport{Con{K.OtherText{}, Con{K.ClaimLoss{}, tail}}}, batch) == False{} : Bool}

law platform_missing_notice:
  for batch: K.Batch
  {K.reportSupportsAttempt(K.ClientReport{[]}, batch) == False{} : Bool}

law platform_no_payload:
  for tail: List<&2, K.Fragment>
  {K.reportSupportsAttempt(K.ClientReport{Con{K.ClaimLoss{}, tail}}, K.EmptyBatch{}) == False{} : Bool}

law platform_bad_payload:
  for tail: List<&2, K.Fragment>
  {K.reportSupportsAttempt(K.ClientReport{Con{K.ClaimLoss{}, tail}}, K.BrokenBatch{}) == False{} : Bool}

law platform_not_failed:
  for sent: Bool
  for identified: Bool
  for reporter: K.Reporter
  for batch: K.Batch
  {K.exceptionalAttempt(K.PartialFailure{False{}, sent, identified}, reporter, batch) == False{} : Bool}

law platform_not_sent:
  for failed: Bool
  for identified: Bool
  for reporter: K.Reporter
  for batch: K.Batch
  {K.exceptionalAttempt(K.PartialFailure{failed, False{}, identified}, reporter, batch) == False{} : Bool}

law platform_no_id:
  for failed: Bool
  for sent: Bool
  for reporter: K.Reporter
  for batch: K.Batch
  {K.exceptionalAttempt(K.PartialFailure{failed, sent, False{}}, reporter, batch) == False{} : Bool}

law platform_unknown_not_sent:
  for reporter: K.Reporter
  for batch: K.Batch
  {K.exceptionalAttempt(K.UnknownAfterSend{}, reporter, batch) == False{} : Bool}

law platform_other_status:
  for reporter: K.Reporter
  for batch: K.Batch
  {K.exceptionalAttempt(K.OtherOutcome{}, reporter, batch) == False{} : Bool}

law delivery_missing_time:
  for trace: K.Trace
  for endpoint: K.Endpoint
  {K.account(K.Untimed{}, trace, endpoint) == K.Hold{} : K.Decision}

law delivery_missing_id:
  for trace: K.Trace
  for endpoint: K.Endpoint
  {K.account(K.Timed{0n}, trace, endpoint) == K.Hold{} : K.Decision}

law delivery_mirror_model:
  {K.validMirror(K.OtherEvent{}) == False{} : Bool}

law delivery_mirror_lineage:
  for bound: Bool
  {K.validMirror(K.MirrorEvent{False{}, bound}) == False{} : Bool}

law delivery_mirror_binding:
  for current: Bool
  {K.validMirror(K.MirrorEvent{current, False{}}) == False{} : Bool}

law delivery_needs_mirror:
  for key: Nat
  for rows: K.Rows
  for endpoint: K.Endpoint
  {K.account(K.Timed{key}, K.Trace{K.OtherEvent{}, rows}, endpoint) == K.Hold{} : K.Decision}

law delivery_fanout_identified:
  for owner: Nat
  for positive: Bool
  {K.linkedFanout(0n, owner, positive) == False{} : Bool}

law delivery_fanout_join:
  for +content: Nat
  for +owner: Nat
  {K.linkedFanout(content, owner, True{}) == K.sameKey(content, owner) : Bool}

law delivery_no_recipients:
  for content: Nat
  for owner: Nat
  {K.linkedFanout(content, owner, False{}) == False{} : Bool}

law positive_keys_compare_by_value:
  for +x: Nat
  for +y: Nat
  {K.sameKey(1n+x, 1n+y) == Nat.is_eq(x, y) : Bool}

law delivery_matching_timestamp:
  for +key: Nat
  for +stamp: Nat
  for grouped: Bool
  for content: Nat
  for owner: Nat
  for positive: Bool
  {Bool.or(Bool.not(K.transport(key, K.Rows{stamp, grouped, content, owner, positive})),
    K.sameKey(key, stamp)) == True{} : Bool}

law delivery_group_and_fanout:
  for key: Nat
  for stamp: Nat
  for +grouped: Bool
  for +content: Nat
  for +owner: Nat
  for +positive: Bool
  {Bool.or(Bool.not(K.transport(key, K.Rows{stamp, grouped, content, owner, positive})),
    Bool.and(grouped, K.linkedFanout(content, owner, positive))) == True{} : Bool}

law delivery_needs_transport:
  for +key: Nat
  for +event: K.Mirror
  for +rows: K.Rows
  {K.platformRecord(key, K.Trace{event, rows}) == Bool.and(K.validMirror(event), K.transport(key, rows)) : Bool}

law endpoint_binds_attempt_and_scope:
  for +key: Nat
  for +ack: Nat
  for +bound: Bool
  {K.confirmed(key, K.EndpointAck{ack, bound}) == Bool.and(K.sameKey(key, ack), bound) : Bool}

law delivery_needs_endpoint:
  for receipt: K.Receipt
  for trace: K.Trace
  {K.account(receipt, trace, K.NoConfirmation{}) == K.Hold{} : K.Decision}

# These are complete inputs to accounting, not assertions about isolated flags.
law delivery_complete:
  {K.account(K.Timed{2n}, K.Trace{K.MirrorEvent{True{}, True{}}, K.Rows{2n, True{}, 3n, 3n, True{}}},
    K.EndpointAck{2n, True{}}) == K.Advance{} : K.Decision}

law fanout_is_not_endpoint:
  {K.account(K.Timed{2n}, K.Trace{K.MirrorEvent{True{}, True{}}, K.Rows{2n, True{}, 3n, 3n, True{}}},
    K.NoConfirmation{}) == K.Hold{} : K.Decision}

law other_contents_fanout_held:
  {K.account(K.Timed{2n}, K.Trace{K.MirrorEvent{True{}, True{}}, K.Rows{2n, True{}, 3n, 4n, True{}}},
    K.EndpointAck{2n, True{}}) == K.Hold{} : K.Decision}

law another_attempts_endpoint_held:
  {K.account(K.Timed{2n}, K.Trace{K.MirrorEvent{True{}, True{}}, K.Rows{2n, True{}, 3n, 3n, True{}}},
    K.EndpointAck{3n, True{}}) == K.Hold{} : K.Decision}

law timed_accounting_rule:
  for +key: Nat
  for +trace: K.Trace
  for +endpoint: K.Endpoint
  {K.account(K.Timed{key}, trace, endpoint) ==
    Bool.pick(K.Decision, Bool.and(K.confirmed(key, endpoint), K.platformRecord(key, trace)), K.Advance{}, K.Hold{}) : K.Decision}
