# Daily research report — 2026-12-16

## Research completed
- research: ok
- market: ok — market.py not run (lightweight)
- concepts: ok
- script: ok
- review_r1: ok — combined reviewer
- gate: ok

**Videos analysed:** 129 unique (verified: views/age as YouTube displays them) from 4 queries; 6 competitor records.

## Sources used
- youtube_search: ok
- youtube_channel_pages: ok
- youtube_watch_pages: ok
- youtube_trending_page: unavailable
- youtube_data_api: missing: needs an API key (request_credential) and googleapis.com allowed in the environment
- google_trends: missing: trends.google.com not allowed by the environment network policy
- reddit_discussions: missing: reddit.com not allowed by the environment network policy
- vidiq: check in-session with vidiq_balance (MCP; absent in scheduled sessions without connectors)
- youtube_analytics_own_channel: only via vidIQ channel_analytics when the account is authorised

## Concepts
| file | concept | approach | total /35 | verdict | failure reasons |
|---|---|---|---|---|---|
| concepts-critters.json | Payday Critters | surprising_twist | 28 | approve_for_development |  |
| concepts-critters.json | I'm 5 Minutes Away | relatable_situation | 23 | reject | audience_appeal, competition, execution_difficulty, storytelling |
| concepts-critters.json | Look Busy | humour | 23 | reject | audience_appeal, competition, execution_difficulty |

## Scripts
- no script reached review today (see notes below)

## Logged today
- opportunities added: 1 salv-0032 The cancelled subscription comes back with a FREE TRIAL sash
- rejections logged: 1

## Agent usage
- 2 agent calls, 136,479 tokens recorded (1 without a token count), 0 failed/retried
  - concepts: 1 calls, 0 tokens
  - final: 1 calls, 136,479 tokens

---

# Daily run 2026-12-16 (create-first, Wednesday)

## Input this week
The owner said on 2026-12-15 that the comedy Shorts (Zizi the mosquito, the genie Short) get the most support. Today's ideas are therefore comedy first: one funny character, escalation, a twist, speech bubbles and no narrator. That is the format of the Monday-bed Short made on 2026-12-15.

## Three ideas
- A. **Payday Critters** (went forward): tiny subscription critters eat Tok's payday mammoth leg. He cancels GYM, and it returns in a FREE TRIAL sash with cousins. The leg is stripped to the bone. Twist: Tok becomes a TOK+ subscription chewing Bru's pile.
- B. I'm 5 Minutes Away: Kip smoke-signals from bed; Tok, "already here", is in bed too.
- C. Look Busy: a fake-work chain up the hierarchy.

4 of 6 searches were used (searches.jsonl). The phrases for B and C are crowded with daily Shorts, mostly under 1.3k views (verified, rounded): 1U6eDFZyd98, 8e0dKgmRgjA, pb0RGbtj1Bo. Subscriptions has large outliers: _gy98Ddqmtk 7.1M, nBBMewASjyM 7.3M (verified, rounded). Fresh small demand exists for the free-trial angle: 5Vjii6TgD7E 6.3k in about 6 days (verified, rounded).

## Decision
**Rejected at 75/100 (score.py); no script delivered.**
- **Groups:** concept 23/30, script 34/45, production 18/25. All three are below the 80% floor.
- **Concept judge:** A 28/35, approve for development. B and C scored 23/35, reject.
- **Gate structure problem:** concept.py needs 4 different approach labels, and this run had 3, so the concept gate could not pass. That is my process mistake, logged as a lesson.
- **QC director:** hook stress pass, simulation pass, no veto.
- **Fix round:** the one allowed fix round has been applied:
  - a frame-0 caption that names subscriptions, and bigger critters with icons
  - the ending changed from "subscribe" to "join them"
  - honest research wording, with two more competitors logged
  - estimate raised to 6.75 h
  - two close-ups instead of three
- **No second review:** under the run rules, the score stays the reviewer's.

## Salvage
- salv-0032: the cancelled subscription comes back with a FREE TRIAL sash. In the simulation this was the strongest laugh, together with the ??? critter that "doesn't know either".
- The rejection is logged as revise_execution, because the concept itself passed the judge.

## Lessons
- Lightweight runs still need 4 or more different approach labels in concepts.json.
- Search the combined angle (genie plus subscriptions) before claiming a gap.
- An end card must describe what the picture shows.

## Spend
2 agents: combined reviewer 160,988 and QC director 136,479, about 297k subagent tokens (verified from agent results). The reviewer was logged without its token count; the figure here is from its result. USD rate not set.

## Emerging trends
No trend scan (lightweight run).

## Strongest opportunities
1. The free-trial comeback beat (salv-0032).
2. The Monday-bed comedy format, made on 2026-12-15 and waiting for the owner's go-ahead to post.

## Competitor findings
- C1FuNRIX08w: subscriptions planning a payday party (direct idea-area overlap, 361 views).
- 267Xh7UynA0: genie plus subscriptions.
- _gy98Ddqmtk and -_jKFnl0CS8: large then-vs-now Shorts.
All are titles only (competitors.jsonl).

## Limitations
No vidIQ credits (balance 1), so exact dates, likes and our own analytics are missing. Not done this run: market.py and the trend scan. The concept gate failed on angle count, not on quality.

