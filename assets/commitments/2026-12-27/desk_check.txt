# What the desk check promises. PROOF.bend proves every law here.
#
# NOT promised: that the reader took the facts from the page correctly (its
# own tests answer for that), or that a released paper is well written. The
# check finds a log and a few faults of fact, and sends them back to the editor.

import Base
import ./kernel.bend as K
import ./papers.bend as P

# ---------------------------------------------------------------------------
# 1. The lead
# ---------------------------------------------------------------------------

# A change to a program never leads while the family has news.
law a_program_never_leads_over_family_news:
  for news: Nat
  {K.leads_wrongly(K.Program{}, 1n+news) == True{} : Bool}

# On a day without family news it may.
law on_a_quiet_day_a_program_may_lead:
  {K.leads_wrongly(K.Program{}, 0n) == False{} : Bool}

law family_life_may_always_lead:
  for news: Nat
  {K.leads_wrongly(K.Household{}, news) == False{} : Bool}

law a_family_members_work_may_always_lead:
  for news: Nat
  {K.leads_wrongly(K.Work{}, news) == False{} : Bool}

law the_season_may_always_lead:
  for news: Nat
  {K.leads_wrongly(K.Season{}, news) == False{} : Bool}

# ---------------------------------------------------------------------------
# 2. Changes to programs are counted, and nothing else is
# ---------------------------------------------------------------------------

law a_program_item_counts_once:
  for who: Nat
  for clock: Bool
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  {K.programs(K.Item{who, K.Program{}, clock, chars, sourced} <> xs) == 1n+K.programs(xs) : Nat}

law a_household_item_is_not_counted:
  for who: Nat
  for clock: Bool
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  {K.programs(K.Item{who, K.Household{}, clock, chars, sourced} <> xs) == K.programs(xs) : Nat}

law a_program_item_adds_its_length:
  for who: Nat
  for clock: Bool
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  {K.program_chars(K.Item{who, K.Program{}, clock, chars, sourced} <> xs) == Nat.add(chars, K.program_chars(xs)) : Nat}

law a_household_item_adds_no_length:
  for who: Nat
  for clock: Bool
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  {K.program_chars(K.Item{who, K.Household{}, clock, chars, sourced} <> xs) == K.program_chars(xs) : Nat}

law an_item_without_a_source_is_counted:
  for who: Nat
  for kind: K.Sort
  for clock: Bool
  for chars: Nat
  for xs: List<&2, K.Item>
  {K.bare(K.Item{who, kind, clock, chars, False{}} <> xs) == 1n+K.bare(xs) : Nat}

law an_item_with_a_source_is_not:
  for who: Nat
  for kind: K.Sort
  for clock: Bool
  for chars: Nat
  for xs: List<&2, K.Item>
  {K.bare(K.Item{who, kind, clock, chars, True{}} <> xs) == K.bare(xs) : Nat}

# ---------------------------------------------------------------------------
# 3. Clock times
# ---------------------------------------------------------------------------

# An item that opens with a clock time makes the run one longer.
law a_clock_item_lengthens_the_chain:
  for who: Nat
  for kind: K.Sort
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  for +now: Nat
  for +best: Nat
  {K.chain(K.Item{who, kind, True{}, chars, sourced} <> xs, now, best) == K.chain(xs, 1n+now, best) : Nat}

# One item that opens otherwise ends the run, and the longest run is kept.
law one_item_without_a_clock_breaks_the_chain:
  for who: Nat
  for kind: K.Sort
  for chars: Nat
  for sourced: Bool
  for xs: List<&2, K.Item>
  for +now: Nat
  for +best: Nat
  {K.chain(K.Item{who, kind, False{}, chars, sourced} <> xs, now, best) == K.chain(xs, 0n, K.longer(now, best)) : Nat}

law the_longer_run_is_kept:
  for +a: Nat
  for extra: Nat
  {K.longer(a, 1n+Nat.add(a, extra)) == 1n+Nat.add(a, extra) : Nat}

law an_equal_run_changes_nothing:
  for +a: Nat
  {K.longer(a, a) == a : Nat}

law with_no_items_left_the_longer_run_stands:
  for +now: Nat
  for +best: Nat
  {K.chain(Nil{}, now, best) == K.longer(now, best) : Nat}

law three_then_a_break_then_one_is_three:
  {K.chain(P.three_one(), 0n, 0n) == 3n : Nat}

# ---------------------------------------------------------------------------
# 4. Official text
# ---------------------------------------------------------------------------

# Text that the rules require whole is never refused for its length.
law required_text_is_never_overquoted:
  for limit: Nat
  for quoted: Nat
  for plain: Bool
  {K.overquoted(limit, K.Notice{quoted, True{}, plain}) == False{} : Bool}

# It needs the paper's own sentence before it.
law required_text_needs_a_plain_sentence:
  for quoted: Nat
  {K.unexplained(K.Notice{quoted, True{}, False{}}) == True{} : Bool}

law a_plain_sentence_is_enough:
  for quoted: Nat
  {K.unexplained(K.Notice{quoted, True{}, True{}}) == False{} : Bool}

law a_short_quotation_needs_no_sentence:
  for quoted: Nat
  for plain: Bool
  {K.unexplained(K.Notice{quoted, False{}, plain}) == False{} : Bool}

# A notice that lacks its sentence is found wherever it stands among the notices.
law an_unexplained_notice_is_found_wherever_it_stands:
  for quoted: Nat
  for later: Nat
  for rest: List<&2, K.Notice>
  {K.any_unexplained(K.Notice{quoted, True{}, True{}} <> K.Notice{later, True{}, False{}} <> rest) == True{} : Bool}

law an_overquoted_notice_is_found_wherever_it_stands:
  {K.any_overquoted(40n, [K.Notice{40n, False{}, False{}}, K.Notice{41n, False{}, False{}}]) == True{} : Bool}

# Any other official text stays within the limit.
law other_official_text_over_the_limit_is_refused:
  for +limit: Nat
  for extra: Nat
  for plain: Bool
  {K.overquoted(limit, K.Notice{1n+Nat.add(limit, extra), False{}, plain}) == True{} : Bool}

law other_official_text_at_the_limit_passes:
  for +limit: Nat
  for plain: Bool
  {K.overquoted(limit, K.Notice{limit, False{}, plain}) == False{} : Bool}

# ---------------------------------------------------------------------------
# 5. A small story stays small
# ---------------------------------------------------------------------------

# A story for which the reader found no household source is not measured by its length.
law a_story_without_household_sources_is_not_measured:
  for stretch: Nat
  for small: Nat
  for +again: Nat
  for told: Nat
  {K.padded(stretch, small, again, K.Story{told, 0n, again, 0n}) == False{} : Bool}

# A day named once too often is padding, however short the story.
law a_day_named_too_often_is_padding:
  for stretch: Nat
  for small: Nat
  for +again: Nat
  for extra: Nat
  for told: Nat
  {K.padded(stretch, small, again, K.Story{told, 0n, 1n+Nat.add(again, extra), 0n}) == True{} : Bool}

# A story that tells when each thing happened is found wherever it stands.
law a_story_full_of_clock_times_is_found_wherever_it_stands:
  {K.any_timed(2n, [K.Story{0n, 0n, 0n, 2n}, K.Story{0n, 0n, 0n, 3n}]) == True{} : Bool}

law with_no_story_no_clock_time_is_told:
  for +limit: Nat
  {K.any_timed(limit, Nil{}) == False{} : Bool}

# ---------------------------------------------------------------------------
# 6. Who did it
# ---------------------------------------------------------------------------

# What the paper says a person did must be borne out by a record of that person.
# Writing is borne out only by writing: whoever merges a change, proposes it,
# talks about it or pushes a branch is not thereby the one who wrote it.
law writing_is_borne_out_by_writing:
  {K.fits(K.Wrote{}, K.Wrote{}) == True{} : Bool}

law writing_is_not_borne_out_by_proposing:
  {K.fits(K.Wrote{}, K.Opened{}) == False{} : Bool}

law writing_is_not_borne_out_by_merging:
  {K.fits(K.Wrote{}, K.Merged{}) == False{} : Bool}

law writing_is_not_borne_out_by_talk:
  {K.fits(K.Wrote{}, K.Spoke{}) == False{} : Bool}

law writing_is_not_borne_out_by_a_branch_update:
  {K.fits(K.Wrote{}, K.Moved{}) == False{} : Bool}

law proposing_is_borne_out_by_writing:
  {K.fits(K.Opened{}, K.Wrote{}) == True{} : Bool}

law proposing_is_borne_out_by_proposing:
  {K.fits(K.Opened{}, K.Opened{}) == True{} : Bool}

law proposing_is_not_borne_out_by_merging:
  {K.fits(K.Opened{}, K.Merged{}) == False{} : Bool}

law proposing_is_not_borne_out_by_talk:
  {K.fits(K.Opened{}, K.Spoke{}) == False{} : Bool}

law proposing_is_not_borne_out_by_a_branch_update:
  {K.fits(K.Opened{}, K.Moved{}) == False{} : Bool}

law merging_is_not_borne_out_by_writing:
  {K.fits(K.Merged{}, K.Wrote{}) == False{} : Bool}

law merging_is_not_borne_out_by_proposing:
  {K.fits(K.Merged{}, K.Opened{}) == False{} : Bool}

law merging_is_borne_out_by_merging:
  {K.fits(K.Merged{}, K.Merged{}) == True{} : Bool}

law merging_is_not_borne_out_by_talk:
  {K.fits(K.Merged{}, K.Spoke{}) == False{} : Bool}

law merging_is_not_borne_out_by_a_branch_update:
  {K.fits(K.Merged{}, K.Moved{}) == False{} : Bool}

# What a person is said to have said, or to have pushed, needs only a record of that person.
law talk_is_borne_out_by_any_record_of_the_person:
  for shown: K.Act
  {K.fits(K.Spoke{}, shown) == True{} : Bool}

law a_push_is_borne_out_by_any_record_of_the_person:
  for shown: K.Act
  {K.fits(K.Moved{}, shown) == True{} : Bool}

# A record bears out a deed for its own author.
law a_record_bears_out_its_author:
  for +who: Nat
  {K.bears(1n+who, K.Wrote{}, K.Deed{1n+who, K.Wrote{}}) == True{} : Bool}

# Another person's record bears out nothing.
law another_persons_record_bears_out_nothing:
  for +who: Nat
  for extra: Nat
  {K.bears(who, K.Wrote{}, K.Deed{1n+Nat.add(who, extra), K.Wrote{}}) == False{} : Bool}

# A record without an author bears out nothing, whatever it shows.
law a_record_without_an_author_bears_out_nothing:
  for who: Nat
  for told: K.Act
  for shown: K.Act
  {K.bears(who, told, K.Deed{0n, shown}) == False{} : Bool}

law nobody_is_not_somebody:
  for who: Nat
  {K.same(1n+who, 0n) == False{} : Bool}

law with_no_record_nothing_is_borne_out:
  for +who: Nat
  for +told: K.Act
  {K.borne(who, told, Nil{}) == False{} : Bool}

law with_no_record_nothing_is_spoiled:
  for +who: Nat
  for +told: K.Act
  {K.spoiled(who, told, Nil{}) == False{} : Bool}

# A push that carried nothing the person wrote is no ground for telling of that
# person's writing: cited beside such a telling, it spoils it.
law ones_own_branch_update_spoils_a_telling_of_writing:
  for +who: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{who, K.Moved{}}) == True{} : Bool}

law another_persons_branch_update_spoils_nothing:
  for +who: Nat
  for extra: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{1n+Nat.add(who, extra), K.Moved{}}) == False{} : Bool}

law a_branch_update_spoils_no_telling_of_proposing:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Opened{}, K.Deed{by, K.Moved{}}) == False{} : Bool}

law a_branch_update_spoils_no_telling_of_merging:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Merged{}, K.Deed{by, K.Moved{}}) == False{} : Bool}

law a_branch_update_spoils_no_telling_of_talk:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Spoke{}, K.Deed{by, K.Moved{}}) == False{} : Bool}

law a_branch_update_spoils_no_telling_of_a_branch_update:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Moved{}, K.Deed{by, K.Moved{}}) == False{} : Bool}

law writing_beside_a_telling_of_writing_spoils_nothing:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{by, K.Wrote{}}) == False{} : Bool}

law proposing_beside_a_telling_of_writing_spoils_nothing:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{by, K.Opened{}}) == False{} : Bool}

law merging_beside_a_telling_of_writing_spoils_nothing:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{by, K.Merged{}}) == False{} : Bool}

law talk_beside_a_telling_of_writing_spoils_nothing:
  for who: Nat
  for by: Nat
  {K.spoils(who, K.Wrote{}, K.Deed{by, K.Spoke{}}) == False{} : Bool}

# ---------------------------------------------------------------------------
# 7. The verdict
# ---------------------------------------------------------------------------

law nothing_wrong_means_release:
  {K.verdict(Nil{}) == K.Release{} : K.Verdict}

law every_reason_reaches_the_editor:
  for r: K.Reason
  for rs: List<&2, K.Reason>
  {K.verdict(r <> rs) == K.Refuse{r <> rs} : K.Verdict}

# A paper written as a log is refused, for these reasons.
law a_log_is_refused:
  {K.judge(P.house(), P.a_log()) == K.Refuse{[K.ProgramLeads{}, K.TooManyPrograms{}, K.ProgramsTooLong{}, K.ClockChain{}, K.OverQuoted{}, K.NoPlainSentence{}, K.Miscredit{}]} : K.Verdict}

# The same day, edited, is released.
law an_edited_paper_is_released:
  {K.judge(P.house(), P.an_edited_paper()) == K.Release{} : K.Verdict}

# A page that is no log may still call two people by a relation their record does not give, and pad a short message.
law a_padded_page_with_a_wrong_relation_is_refused:
  {K.judge(P.house(), P.a_padded_page()) == K.Refuse{[K.Padded{}, K.Relation{}]} : K.Verdict}

# A day with no news at all passes, whatever the limits are.
law a_quiet_day_is_released:
  for l: K.Limits
  {K.judge(l, P.quiet_day()) == K.Release{} : K.Verdict}

# A paper exactly at every limit passes; one step over any limit does not.
law a_paper_at_the_limits_is_released:
  {K.judge(P.house(), P.at_the_limits()) == K.Release{} : K.Verdict}

law one_program_too_many_is_refused:
  {K.judge(P.house(), P.one_program_more()) == K.Refuse{[K.TooManyPrograms{}]} : K.Verdict}

law one_character_too_many_is_refused:
  {K.judge(P.house(), P.one_character_more()) == K.Refuse{[K.ProgramsTooLong{}]} : K.Verdict}

law one_clock_too_many_is_refused:
  {K.judge(P.house(), P.one_clock_more()) == K.Refuse{[K.ClockChain{}]} : K.Verdict}

law one_clock_time_too_many_in_a_story_is_refused:
  {K.judge(P.house(), P.one_clock_time_more_in_a_story()) == K.Refuse{[K.ClockChain{}]} : K.Verdict}

law one_quoted_character_too_many_is_refused:
  {K.judge(P.house(), P.one_quoted_character_more()) == K.Refuse{[K.OverQuoted{}]} : K.Verdict}

law required_text_without_a_sentence_is_refused:
  {K.judge(P.house(), P.whole_text_without_a_sentence()) == K.Refuse{[K.NoPlainSentence{}]} : K.Verdict}

law a_wrong_credit_is_refused:
  {K.judge(P.house(), P.one_wrong_credit()) == K.Refuse{[K.Miscredit{}]} : K.Verdict}

law a_program_that_leads_over_news_is_refused:
  {K.judge(P.house(), P.a_program_leads()) == K.Refuse{[K.ProgramLeads{}]} : K.Verdict}

law one_repeat_too_many_is_refused:
  {K.judge(P.house(), P.one_repeat_more()) == K.Refuse{[K.ToldTwice{}]} : K.Verdict}

law a_stray_photograph_is_refused:
  {K.judge(P.house(), P.one_stray_photo()) == K.Refuse{[K.StrayPhoto{}]} : K.Verdict}

law an_item_without_a_source_is_refused:
  {K.judge(P.house(), P.one_bare_item()) == K.Refuse{[K.Unsourced{}]} : K.Verdict}

# A story may be so many times as long as its household sources, and no longer.
law one_character_past_its_sources_is_refused:
  {K.judge(P.house(), P.one_character_past_its_sources()) == K.Refuse{[K.Padded{}]} : K.Verdict}

# A story on almost no source may still be as long as a small story, and no longer.
law one_character_past_a_small_story_is_refused:
  {K.judge(P.house(), P.one_character_past_a_small_story()) == K.Refuse{[K.Padded{}]} : K.Verdict}

law one_day_named_once_more_is_refused:
  {K.judge(P.house(), P.one_day_named_once_more()) == K.Refuse{[K.Padded{}]} : K.Verdict}

# A page may tell another person's fix as a member's own, because a push carried it in.
law a_page_that_gives_a_person_anothers_work_is_refused:
  {K.judge(P.house(), P.a_page_with_anothers_work()) == K.Refuse{[K.Misattributed{}]} : K.Verdict}

# A lead that tells when each message came is a log inside a story.
law a_story_told_as_a_timetable_is_refused:
  {K.judge(P.house(), P.a_timetable()) == K.Refuse{[K.ClockChain{}]} : K.Verdict}

law a_merge_told_as_writing_is_refused:
  {K.judge(P.house(), P.one_merge_told_as_writing()) == K.Refuse{[K.Misattributed{}]} : K.Verdict}

law a_branch_update_told_as_writing_is_refused:
  {K.judge(P.house(), P.one_branch_update_told_as_writing()) == K.Refuse{[K.Misattributed{}]} : K.Verdict}

law a_proposal_told_as_writing_is_refused:
  {K.judge(P.house(), P.one_proposal_told_as_writing()) == K.Refuse{[K.Misattributed{}]} : K.Verdict}

law a_deed_from_a_record_without_an_author_is_refused:
  {K.judge(P.house(), P.one_deed_from_a_record_without_an_author()) == K.Refuse{[K.Misattributed{}]} : K.Verdict}

# One word for a relation that neither the family's record nor the day's sources support is enough.
law an_unsupported_relation_is_refused:
  {K.judge(P.house(), P.one_unsupported_relation()) == K.Refuse{[K.Relation{}]} : K.Verdict}

# ---------------------------------------------------------------------------
# 8. Exactly one paper
# ---------------------------------------------------------------------------

# A released version goes out at once, unmarked.
law a_release_goes_out_unmarked:
  for rest: List<&2, K.Try>
  for left: Nat
  for +held: Bool
  for +at: Nat
  for +kept: Nat
  for +nth: Nat
  {K.go(K.Try{True{}, K.Release{}} <> rest, left, held, at, kept, nth) == K.Sent{nth, False{}} : K.Outcome}

# A version that failed another gate is never chosen, whatever its style. It could not be sent
# anyway, so it uses no try: the tries are for versions that could go out.
law an_unsafe_version_is_passed_over_and_uses_no_try:
  for v: K.Verdict
  for rest: List<&2, K.Try>
  for left: Nat
  for +held: Bool
  for +at: Nat
  for +kept: Nat
  for +nth: Nat
  {K.go(K.Try{False{}, v} <> rest, left, held, at, kept, nth) == K.go(rest, left, held, at, kept, 1n+nth) : K.Outcome}

# So a released version that follows it is read and sent, however few tries are left.
law after_an_unsafe_version_a_released_one_is_still_read:
  for v: K.Verdict
  for rest: List<&2, K.Try>
  for left: Nat
  for +held: Bool
  for +at: Nat
  for +kept: Nat
  for +nth: Nat
  {K.go(K.Try{False{}, v} <> K.Try{True{}, K.Release{}} <> rest, left, held, at, kept, nth) == K.Sent{1n+nth, False{}} : K.Outcome}

law an_unsafe_last_version_changes_nothing:
  for v: K.Verdict
  for left: Nat
  for +held: Bool
  for +at: Nat
  for +kept: Nat
  for +nth: Nat
  {K.go([K.Try{False{}, v}], left, held, at, kept, nth) == K.finish(held, at) : K.Outcome}

# Three drafts fail another gate and carry the same two faults of style. The fourth could be sent:
# the editor still has both tries, and the released sixth version goes out.
law drafts_that_could_not_be_sent_leave_the_tries_whole:
  {K.settle([K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{True{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{True{}, K.Refuse{[K.ProgramsTooLong{}]}}, K.Try{True{}, K.Release{}}], 2n) == K.Sent{5n, False{}} : K.Outcome}

# With no try at all, the first version that could be sent still goes out, marked.
law after_drafts_that_could_not_be_sent_the_first_sendable_one_goes_out_marked:
  {K.settle([K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{True{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}], 0n) == K.Sent{2n, True{}} : K.Outcome}

# When no draft could ever be sent, a rule about style sends nothing and holds nothing: the other gates decide.
law when_no_draft_could_be_sent_style_sends_nothing:
  {K.settle([K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}, K.Try{False{}, K.Refuse{[K.TooManyPrograms{}, K.ProgramsTooLong{}]}}], 2n) == K.Held{} : K.Outcome}

# When no version is safe, this kernel sends nothing: the other gates decide.
law style_never_sends_an_unsafe_paper:
  for v: K.Verdict
  for tries: Nat
  {K.settle([K.Try{False{}, v}], tries) == K.Held{} : K.Outcome}

# After the last try, a refused version that is safe goes out, marked.
law after_the_last_try_the_paper_goes_out_marked:
  for +rs: List<&2, K.Reason>
  for rest: List<&2, K.Try>
  for +nth: Nat
  {K.go(K.Try{True{}, K.Refuse{rs}} <> rest, 0n, False{}, 0n, 0n, nth) == K.Sent{nth, True{}} : K.Outcome}

# Once one safe version is kept, exactly one paper goes out, whatever follows.
law a_safe_version_always_brings_one_paper:
  for ts: List<&2, K.Try>
  for left: Nat
  for +at: Nat
  for +kept: Nat
  for +nth: Nat
  {K.papers(K.go(ts, left, True{}, at, kept, nth)) == 1n : Nat}

# So a rule about style never leaves the family without a paper.
law style_never_costs_the_family_its_paper:
  for v: K.Verdict
  for rest: List<&2, K.Try>
  for tries: Nat
  {K.papers(K.settle(K.Try{True{}, v} <> rest, tries)) == 1n : Nat}

# The count starts with nothing kept, at the first version.
law settling_starts_with_nothing_kept:
  for ts: List<&2, K.Try>
  for tries: Nat
  {K.settle(ts, tries) == K.go(ts, tries, False{}, 0n, 0n, 0n) : K.Outcome}

law no_reasons_weigh_nothing:
  {K.burden(Nil{}) == 0n : Nat}

law a_fault_of_style_weighs_one:
  {K.burden([K.ClockChain{}]) == 1n : Nat}

law a_fault_of_fact_weighs_ten:
  {K.burden([K.Miscredit{}]) == 10n : Nat}

law padding_is_a_fault_of_style:
  {K.burden([K.Padded{}]) == 1n : Nat}

# Giving a person the work of somebody else weighs exactly what a missing source weighs.
law anothers_work_weighs_as_a_missing_source:
  {K.weight(K.Misattributed{}) == K.weight(K.Unsourced{}) : Nat}

# A wrong relation weighs exactly what a missing source weighs.
law a_wrong_relation_weighs_as_a_missing_source:
  {K.weight(K.Relation{}) == K.weight(K.Unsourced{}) : Nat}

law one_paper_is_one:
  for nth: Nat
  for marked: Bool
  {K.papers(K.Sent{nth, marked}) == 1n : Nat}

law a_held_paper_is_none:
  {K.papers(K.Held{}) == 0n : Nat}

# The editor has a fixed number of tries: a later version is never read.
law the_tries_are_fixed:
  {K.settle([K.Try{True{}, K.Refuse{[K.ClockChain{}]}}, K.Try{True{}, K.Refuse{[K.ClockChain{}, K.ToldTwice{}]}}, K.Try{True{}, K.Release{}}], 1n) == K.Sent{0n, True{}} : K.Outcome}

# Of the refused versions the lightest goes out; on a tie, the later.
law the_lighter_version_goes_out:
  {K.settle([K.Try{True{}, K.Refuse{[K.ClockChain{}, K.TooManyPrograms{}]}}, K.Try{True{}, K.Refuse{[K.ClockChain{}]}}], 1n) == K.Sent{1n, True{}} : K.Outcome}

law a_heavier_later_version_does_not_replace_it:
  {K.settle([K.Try{True{}, K.Refuse{[K.ClockChain{}]}}, K.Try{True{}, K.Refuse{[K.ClockChain{}, K.TooManyPrograms{}]}}], 1n) == K.Sent{0n, True{}} : K.Outcome}

law on_a_tie_the_later_version_goes_out:
  {K.settle([K.Try{True{}, K.Refuse{[K.ClockChain{}]}}, K.Try{True{}, K.Refuse{[K.OverQuoted{}]}}], 1n) == K.Sent{1n, True{}} : K.Outcome}

# One fault of fact outweighs every fault of style together.
law a_fault_of_fact_outweighs_all_style:
  {K.settle([K.Try{True{}, K.Refuse{[K.ProgramLeads{}, K.TooManyPrograms{}, K.ProgramsTooLong{}, K.ClockChain{}, K.OverQuoted{}, K.NoPlainSentence{}, K.ToldTwice{}, K.StrayPhoto{}, K.Padded{}]}}, K.Try{True{}, K.Refuse{[K.Miscredit{}]}}], 1n) == K.Sent{0n, True{}} : K.Outcome}

law a_missing_source_is_a_fault_of_fact:
  {K.settle([K.Try{True{}, K.Refuse{[K.ProgramLeads{}, K.TooManyPrograms{}, K.ProgramsTooLong{}, K.ClockChain{}, K.OverQuoted{}, K.NoPlainSentence{}, K.ToldTwice{}, K.StrayPhoto{}, K.Padded{}]}}, K.Try{True{}, K.Refuse{[K.Unsourced{}]}}], 1n) == K.Sent{0n, True{}} : K.Outcome}

law a_wrong_relation_is_a_fault_of_fact:
  {K.settle([K.Try{True{}, K.Refuse{[K.ProgramLeads{}, K.TooManyPrograms{}, K.ProgramsTooLong{}, K.ClockChain{}, K.OverQuoted{}, K.NoPlainSentence{}, K.ToldTwice{}, K.StrayPhoto{}, K.Padded{}]}}, K.Try{True{}, K.Refuse{[K.Relation{}]}}], 1n) == K.Sent{0n, True{}} : K.Outcome}

law giving_a_person_anothers_work_is_a_fault_of_fact:
  {K.settle([K.Try{True{}, K.Refuse{[K.ProgramLeads{}, K.TooManyPrograms{}, K.ProgramsTooLong{}, K.ClockChain{}, K.OverQuoted{}, K.NoPlainSentence{}, K.ToldTwice{}, K.StrayPhoto{}, K.Padded{}]}}, K.Try{True{}, K.Refuse{[K.Misattributed{}]}}], 1n) == K.Sent{0n, True{}} : K.Outcome}
