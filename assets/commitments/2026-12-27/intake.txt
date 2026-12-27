import Base
import ./kernel.bend as K

# A marker inside the body is not a reference. Test all possible suffixes.
law submission_tagged:
  for rest: List<&2, K.Token>
  {K.tagged(K.Tag{} <> rest) == True{} : Bool}

law submission_embedded:
  for rest: List<&2, K.Token>
  {K.tagged(K.Body{} <> K.Tag{} <> rest) == False{} : Bool}

law submission_missing:
  for mark: K.Mark
  {K.ledger(False{}, mark) == K.Missing{} : K.Ledger}

law submission_absent:
  {K.ledger(True{}, K.Absent{}) == K.Free{} : K.Ledger}

law submission_zero:
  {K.ledger(True{}, K.NumericZero{}) == K.Free{} : K.Ledger}

law submission_other:
  {K.ledger(True{}, K.Other{}) == K.Spent{} : K.Ledger}

law submission_empty_text:
  {K.ledger(True{}, K.Written{0n}) == K.Free{} : K.Ledger}

law submission_nonempty_text:
  for n: Nat
  {K.ledger(True{}, K.Written{1n+n}) == K.Spent{} : K.Ledger}

law missing_row_stops_every_filing:
  for mark: K.Mark
  for filing: K.Filing
  for consent: K.Consent
  {K.permitted(K.Submission{K.Entry{[K.Tag{}], False{}, mark}, filing}, consent) == False{} : Bool}

law printed_row_stops_every_filing:
  for n: Nat
  for filing: K.Filing
  for consent: K.Consent
  {K.permitted(K.Submission{K.Entry{[K.Tag{}], True{}, K.Written{1n+n}}, filing}, consent) == False{} : Bool}

# Time is discrete. The first two families rule out the entire exterior.
law window_requires_newer:
  for +t: Nat
  for lag: Nat
  for hi: Nat
  {K.in_window(t, 1n+Nat.add(t, lag), hi) == False{} : Bool}

law window_requires_as_of:
  for +hi: Nat
  for +lead: Nat
  for lo: Nat
  {K.in_window(1n+Nat.add(hi, lead), lo, hi) == False{} : Bool}

law window_equal_send_denied:
  for +t: Nat
  for hi: Nat
  {K.in_window(t, t, hi) == False{} : Bool}

law window_first_millisecond:
  for +t: Nat
  {K.in_window(1n+t, t, 1n+t) == True{} : Bool}

law window_future_denied:
  {K.in_window(9n, 4n, 8n) == False{} : Bool}

law replay_is_never_new:
  for consent: K.Consent
  for source: K.Source
  {K.admit(K.Review{True{}, False{}, consent}, K.Replay{}, source) == False{} : Bool}

law no_timestamp_no_admission:
  for consent: K.Consent
  for source: K.Source
  {K.admit(K.Review{True{}, False{}, consent}, K.Undated{}, source) == False{} : Bool}

law stale_even_if_unused_and_explicit:
  {K.admit(K.Review{True{}, False{}, K.Explicit{}}, K.NewSource{4n, 4n, 8n},
    K.Submission{K.Entry{[K.Tag{}], True{}, K.Absent{}}, K.OwnWork{}}) == False{} : Bool}

law new_direct_submission:
  {K.admit(K.Review{True{}, False{}, K.Explicit{}}, K.NewSource{6n, 4n, 8n},
    K.Submission{K.Entry{[K.Tag{}], True{}, K.Absent{}}, K.OwnWork{}}) == True{} : Bool}

# A veto outranks every form of evidence.
law intake_unprintable:
  for blocked: Bool
  for consent: K.Consent
  for arrival: K.Arrival
  for source: K.Source
  {K.admit(K.Review{False{}, blocked, consent}, arrival, source) == False{} : Bool}

law intake_blocked:
  for consent: K.Consent
  for arrival: K.Arrival
  for source: K.Source
  {K.admit(K.Review{True{}, True{}, consent}, arrival, source) == False{} : Bool}

# Protected authors: neither the byline nor authority to file counts as a key.
law intake_no_anonymous_key:
  for other: K.Key
  {K.independent(K.Keys{K.Unconfirmed{}, other}) == False{} : Bool}

law intake_alias_is_one:
  for +seat: K.Key
  for edition: K.Edition
  {K.media(K.Keys{seat, seat}, edition) == K.NeedText{} : K.Clearance}

law intake_archive_is_text_only:
  {K.media(K.Keys{K.FirstSeat{}, K.SecondSeat{}}, K.TextOnly{}) == K.Cleared{} : K.Clearance}

law intake_image_is_separate:
  {K.admit(K.Review{True{}, False{}, K.Explicit{}}, K.NewSource{8n, 4n, 8n},
    K.Submission{K.Entry{[K.Tag{}], True{}, K.Absent{}},
      K.Protected{K.AuthorizedProxy{}, K.Keys{K.FirstSeat{}, K.SecondSeat{}},
        K.Illustrated{K.Keys{K.FirstSeat{}, K.FirstSeat{}}}}}) == False{} : Bool}

law intake_both_pairs:
  {K.admit(K.Review{True{}, False{}, K.Explicit{}}, K.NewSource{8n, 4n, 8n},
    K.Submission{K.Entry{[K.Tag{}], True{}, K.Absent{}},
      K.Protected{K.AuthorizedProxy{}, K.Keys{K.FirstSeat{}, K.SecondSeat{}},
        K.Illustrated{K.Keys{K.SecondSeat{}, K.FirstSeat{}}}}}) == True{} : Bool}

law intake_protected_needs_keys:
  for edition: K.Edition
  for other: K.Key
  {K.authorized(K.Protected{K.InPerson{}, K.Keys{K.Unconfirmed{}, other}, edition}, K.Explicit{}) == False{} : Bool}

law intake_protected_explicit:
  {K.authorized(K.Protected{K.InPerson{}, K.Keys{K.FirstSeat{}, K.SecondSeat{}}, K.TextOnly{}}, K.Explicit{}) == True{} : Bool}

law proxy_cannot_replace_image_grants:
  for image: K.Keys
  {K.authorized(K.Protected{K.AuthorizedProxy{}, K.Keys{K.SecondSeat{}, K.FirstSeat{}},
    K.Illustrated{image}}, K.Explicit{}) == K.independent(image) : Bool}

law proxy_cannot_replace_text_grants:
  for text: K.Keys
  {K.authorized(K.Protected{K.AuthorizedProxy{}, text,
    K.Illustrated{K.Keys{K.FirstSeat{}, K.SecondSeat{}}}}, K.Explicit{}) == K.independent(text) : Bool}

law unknown_proxy_cannot_file:
  for text: K.Keys
  for edition: K.Edition
  for consent: K.Consent
  {K.authorized(K.Protected{K.UnverifiedProxy{}, text, edition}, consent) == False{} : Bool}

law standing_cannot_replace_explicit:
  for text: K.Keys
  for edition: K.Edition
  {K.authorized(K.Protected{K.AuthorizedProxy{}, text, edition}, K.Standing{}) == False{} : Bool}

# An approval-like status is not a grant. Automatic use has a narrow scope.
law intake_no_approval_prefix:
  for filing: K.Filing
  {K.authorized(filing, K.Pending{}) == False{} : Bool}

law intake_no_silence:
  for filing: K.Filing
  {K.authorized(filing, K.Silent{}) == False{} : Bool}

law intake_excluded_source:
  for consent: K.Consent
  {K.permitted(K.Excluded{}, consent) == False{} : Bool}

law intake_private_explicit_only:
  for consent: K.Consent
  {K.permitted(K.PrivateNote{}, consent) == K.explicit(consent) : Bool}

law intake_speech_public:
  {K.permitted(K.PublicWork{True{}, K.Speaker{}, K.Talk{}}, K.Standing{}) == True{} : Bool}

law intake_post_public:
  {K.permitted(K.PublicWork{True{}, K.Correspondent{}, K.Post{}}, K.Standing{}) == True{} : Bool}

law intake_no_post_extension:
  for consent: K.Consent
  {K.permitted(K.PublicWork{True{}, K.Contributor{}, K.Post{}}, consent) == False{} : Bool}

law intake_activity_actor:
  for matches: Bool
  {K.permitted(K.PublicWork{True{}, K.Contributor{}, K.Activity{matches}}, K.Standing{}) == matches : Bool}

law intake_no_other_feed:
  for matches: Bool
  {K.standing(K.Speaker{}, K.Activity{matches}) == False{} : Bool}

law public_grant_needs_publication:
  for role: K.Role
  for work: K.Work
  for consent: K.Consent
  {K.permitted(K.PublicWork{False{}, role, work}, consent) == False{} : Bool}

law no_automatic_scope_without_grant:
  for work: K.Work
  {K.standing(K.NoGrant{}, work) == False{} : Bool}

law intake_feed_mandate:
  {K.authorized(K.Delegated{K.SameFeed{}}, K.FeedMandate{}) == True{} : Bool}

law intake_no_feed_transfer:
  for consent: K.Consent
  {K.authorized(K.Delegated{K.Unbound{}}, consent) == False{} : Bool}

law document_mandate:
  {K.authorized(K.Delegated{K.SameDocument{}}, K.DocumentMandate{}) == True{} : Bool}

law a_feed_is_not_a_document:
  {K.authorized(K.Delegated{K.SameDocument{}}, K.FeedMandate{}) == False{} : Bool}
