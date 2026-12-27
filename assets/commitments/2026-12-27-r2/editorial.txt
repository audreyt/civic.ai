import Base
import ./kernel.bend as K

law locked_without_extension_preserves:
  for replace: Bool
  {K.edit_right(True{}, False{}, replace) == K.Preserve{} : K.Edit}

law locked_extension_only_appends:
  for replace: Bool
  {K.edit_right(True{}, True{}, replace) == K.AppendOnly{} : K.Edit}

law a_general_grant_cannot_rewrite_an_extendable_lock:
  {K.edit_right(True{}, True{}, True{}) == K.AppendOnly{} : K.Edit}

law an_unlocked_slot_still_needs_a_write_grant:
  for extend: Bool
  {K.edit_right(False{}, extend, False{}) == K.Preserve{} : K.Edit}

law an_unlocked_write_grant_can_replace:
  for extend: Bool
  {K.edit_right(False{}, extend, True{}) == K.Replace{} : K.Edit}

law submission_without_reword_grant_is_exact:
  {K.wording(True{}, False{}) == K.QuoteExactly{} : K.Wording}

law submission_with_reword_grant_allows_copy:
  {K.wording(True{}, True{}) == K.ComposeCopy{} : K.Wording}

law ordinary_reporting_is_not_a_submission:
  for grant: Bool
  {K.wording(False{}, grant) == K.ComposeCopy{} : K.Wording}

law wire_never_fills_a_feature_hole:
  for openings: K.Openings
  for support: Bool
  {K.place(K.WireOnly{}, openings, support) == K.Brief{K.DigestColumn{}} : K.Seat}

law a_circle_lead_takes_priority:
  for second: Bool
  for support: Bool
  {K.place(K.CircleReport{}, K.Openings{True{}, second}, support) == K.Lead{} : K.Seat}

law a_related_report_can_open:
  for second: Bool
  for support: Bool
  {K.place(K.RelatedReport{}, K.Openings{True{}, second}, support) == K.Lead{} : K.Seat}

law a_weak_circle_story_stays_a_brief:
  for second: Bool
  {K.place(K.CircleReport{}, K.Openings{False{}, second}, False{}) == K.Brief{K.CircleColumn{}} : K.Seat}

law a_weak_related_story_returns_to_the_digest:
  for second: Bool
  {K.place(K.RelatedReport{}, K.Openings{False{}, second}, False{}) == K.Brief{K.DigestColumn{}} : K.Seat}

law independent_circle_reporting_can_take_second:
  {K.place(K.CircleReport{}, K.Openings{False{}, True{}}, True{}) == K.Second{} : K.Seat}

law independent_related_reporting_can_take_second:
  {K.place(K.RelatedReport{}, K.Openings{False{}, True{}}, True{}) == K.Second{} : K.Seat}

law occupied_features_preserve_the_brief_destination:
  for support: Bool
  for column: K.Column
  {K.feature_seat(K.Openings{False{}, False{}}, support, column) == K.Brief{column} : K.Seat}

law failed_admission_has_no_seat:
  for source: K.Source
  for openings: K.Openings
  for support: Bool
  {K.assign(K.Intake{False{}, source}, openings, support) == K.Hold{} : K.Seat}

law a_permission_flag_cannot_promote_a_private_or_unknown_source:
  for openings: K.Openings
  for support: Bool
  {K.assign(K.Intake{True{}, K.PrivateOrUnknown{}}, openings, support) == K.Hold{} : K.Seat}

law a_current_service_keeps_its_own_column:
  for service: K.Service
  for openings: K.Openings
  for support: Bool
  {K.assign(K.Intake{True{}, K.FixedService{service}}, openings, support) == K.ServiceSeat{service} : K.Seat}

law an_undated_dispatch_cannot_take_any_seat:
  for pitch: K.Pitch
  for openings: K.Openings
  for support: Bool
  {K.assign(K.Intake{True{}, K.Dispatch{False{}, pitch}}, openings, support) == K.Hold{} : K.Seat}

law an_eligible_dated_dispatch_uses_the_pitch_rule:
  for pitch: K.Pitch
  for openings: K.Openings
  for support: Bool
  {K.assign(K.Intake{True{}, K.Dispatch{True{}, pitch}}, openings, support) == K.place(pitch, openings, support) : K.Seat}

law zero_is_short:
  {K.digest(0n) == K.Short{} : K.Digest}

law one_is_short:
  {K.digest(1n) == K.Short{} : K.Digest}

law two_is_short:
  {K.digest(2n) == K.Short{} : K.Digest}

law three_opens_the_digest:
  {K.digest(3n) == K.InRange{} : K.Digest}

law four_is_in_range:
  {K.digest(4n) == K.InRange{} : K.Digest}

law five_still_fits:
  {K.digest(5n) == K.InRange{} : K.Digest}

law six_and_every_larger_digest_is_excess:
  for extra: Nat
  {K.digest(Nat.add(6n, extra)) == K.Excess{} : K.Digest}

law a_deed_claim_needs_a_joint_source:
  {K.review(K.Credit{True{}, False{}}) == K.UnsupportedCredit{} : K.Finding}

law supported_credit_clears:
  {K.review(K.Credit{True{}, True{}}) == K.NoFinding{} : K.Finding}

law no_deed_claim_needs_no_credit:
  for source: Bool
  {K.review(K.Credit{False{}, source}) == K.NoFinding{} : K.Finding}

law a_due_photo_must_be_in_its_own_item:
  {K.review(K.Companion{True{}, False{}}) == K.MissingCompanion{} : K.Finding}

law the_due_photo_in_place_clears:
  {K.review(K.Companion{True{}, True{}}) == K.NoFinding{} : K.Finding}

law no_photo_due_is_not_a_missing_photo:
  for present: Bool
  {K.review(K.Companion{False{}, present}) == K.NoFinding{} : K.Finding}

law an_applicable_notice_cannot_hide_in_a_fold:
  {K.review(K.Notice{True{}, False{}}) == K.FoldOnlyNotice{} : K.Finding}

law naming_the_notice_in_open_copy_clears:
  {K.review(K.Notice{True{}, True{}}) == K.NoFinding{} : K.Finding}

law an_inapplicable_notice_is_not_required:
  for named: Bool
  {K.review(K.Notice{False{}, named}) == K.NoFinding{} : K.Finding}

law a_section_inside_another_is_broken:
  {K.review(K.Section{True{}}) == K.BrokenSection{} : K.Finding}

law a_sibling_section_clears:
  {K.review(K.Section{False{}}) == K.NoFinding{} : K.Finding}

law circle_news_needs_a_visible_origin:
  {K.review(K.Origin{True{}, False{}}) == K.UnplacedNews{} : K.Finding}

law circle_news_with_an_origin_clears:
  {K.review(K.Origin{True{}, True{}}) == K.NoFinding{} : K.Finding}

law other_news_has_no_circle_origin_obligation:
  for visible: Bool
  {K.review(K.Origin{False{}, visible}) == K.NoFinding{} : K.Finding}

law unsupported_credit_costs_more_than_all_styles:
  for cap: Nat
  {K.weight(K.UnsupportedCredit{}, cap) == 1n+cap : Nat}

law broken_structure_costs_more_than_all_styles:
  for cap: Nat
  {K.weight(K.BrokenSection{}, cap) == 1n+cap : Nat}

law a_missing_companion_is_one_style_finding:
  for cap: Nat
  {K.weight(K.MissingCompanion{}, cap) == 1n : Nat}

law a_fold_only_notice_is_one_style_finding:
  for cap: Nat
  {K.weight(K.FoldOnlyNotice{}, cap) == 1n : Nat}

law unplaced_news_is_one_style_finding:
  for cap: Nat
  {K.weight(K.UnplacedNews{}, cap) == 1n : Nat}

law a_clear_observation_adds_no_weight:
  for cap: Nat
  {K.weight(K.NoFinding{}, cap) == 0n : Nat}

# A concrete policy witness crosses the observation and weight boundary.
law a_broken_section_costs_thirteen_at_twelve:
  {K.weight(K.review(K.Section{True{}}), 12n) == 13n : Nat}
