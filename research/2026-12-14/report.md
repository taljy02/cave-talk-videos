# Daily research report — 2026-12-14

## Research completed
- performance: ok
- research: ok — lean: 5 of 6 searches, demand/copy check only
- market: ok — lean mode: demand checked from logged search rows; market.py not run
- script: ok — beats 20.0 s beatcheck 0 errors/0 warnings; evidence 0 errors
- gate: ok — rejected 68/100

**Videos analysed:** 145 unique (verified: views/age as YouTube displays them) from 5 queries; 6 competitor records.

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
| concepts-hunt.json | We Should Hunt Sometime | surprising_twist | 26 | improve | audience_appeal, competition |
| concepts-hunt.json | The Group Chat Boulder | visual_comedy | 23 | reinvent | audience_appeal, competition, premise, storytelling |
| concepts-hunt.json | Seen | relatable_situation | 19 | reinvent | audience_appeal, competition, execution_difficulty, premise, storytelling |
| concepts-hunt.json | Sometime, the Calendar | humour | 18 | reject | audience_appeal, competition, execution_difficulty, premise, storytelling |
| concepts-hunt.json | Old Friends, One Step | emotional_story | 23 | reinvent | audience_appeal, competition, storytelling |

## Scripts
- no script reached review today (see notes below)

## Logged today
- opportunities added: 3 reje-0029 We Should Hunt Sometime; salv-0030 Decades in one locked frame (sometime friends); visu-0031 Group chat boulder
- rejections logged: 1

## Agent usage
- 2 agent calls, 314,247 tokens recorded (0 without a token count), 0 failed/retried
  - review: 1 calls, 164,907 tokens
  - qc: 1 calls, 149,340 tokens

---

# Daily run 2026-12-14 (create-first, Monday)

## Our channel (Monday performance step)
vidIQ user_channels (free) gave verified totals: 11 subscribers, 19,826 views, 24 videos. Per-video analytics were *missing*: the vidIQ balance is 1 credit, channel_analytics costs 5, and credits refill on 2027-01-03. Lessons come from research/performance/2026-12-08.json (verified, window 2026-11-20 to 2026-12-08, 19 videos):
1. Shares are almost zero: 1 share in total across 19 videos (SsmH4nW3OYs). Shareability is the biggest gap, so ideas need a "send this to X" moment.
2. Retention is already strong. Five videos average over 90% viewed (-SKt2MY6hpw 111%, SsmH4nW3OYs 121%, jJY87zlBFZI 98%, okKsQqpbQo4 96%, WETfl9g_KRQ 92%), so short looping Shorts work.
3. Views flatten at about 1.1–1.9k for the top nine. Engaged views are about 30–50% of views (verified), so the first-second stop is where we lose people.
4. Growth is small: 9 subscribers gained in the window (verified). There is no evidence yet on which format converts.

Applied today: I picked an idea with a built-in share prompt ("tag your sometime friend") and a loop ending.

## Three ideas
- A. **We Should Hunt Sometime**: old cavemen wave across mist for 60 years, and the gap is one step. It went forward.
- B. The Group Chat Boulder: a "dinner?" stone grows into a boulder pinning Kip.
- C. Seen: footprints past a wall message act as the cave read receipt.
- Two variants of A (Calendar, Old Friends) were added so the concept gate has five angles.

5 of 6 searches used. Demand for the phrase is verified and recent: LgqmANK0Lc0 220k Short and yoUQeg-JKzQ 472,680 long-form, both about 30 days old (rounded).

## Decision
Rejected at 68/100 (score.py), with no script delivered. The concept gate gave A "improve" at 26/35, with scroll_stop 3 below the critical floor of 4. The others scored 23, 23, 19 and 18. The QC director passed the hook stress test, failed the simulation and did not veto.
- Fatal mechanics: at readable size the one-step gap shows from frame 0.
- With the sound off, the hook loses "sometime".
- Four seasons read as one year.
- The ending echoes LgqmANK0Lc0.

Following the North star, there was no revise loop on an average concept.

## Salvage
- salv-0030: decades in one locked frame (hide depth, not width; add a year counter).
- visu-0031: the group chat boulder.
- reje-0029 logged.

## Lessons
- Sketch the 9:16 frame before writing a distance or scale reveal.
- Frame-0 captions must raise the question, not answer it.
- A time-lapse that claims decades needs a counter on screen.

## Spend
2 agents (combined reviewer 164,907 and QC director 149,340), about 314k subagent tokens in total (verified from agent results). USD is not set.

## Emerging trends
None scanned (lean create-first run, no trend scan by design). Demand checks only. "We should hang out sometime" has fresh 1–6k Shorts within the last 3–21 days, plus two 200k+ videos about 30 days old (verified views, rounded ages).

## Strongest opportunities
1. The "sometime friend" topic, with a frame-0 that hides depth, not width (salv-0030). The demand is verified and recent.
2. A share-prompt ending on every idea, since our shares are near zero (verified).
3. They Carved Its Feet Off (salv-0028, from Friday), still open.

## Competitor findings
- Direct: LgqmANK0Lc0 (220k), 3ICTXtMffTI, TC2lYF4ytbE and 5darYL9A3Yg.
- Loose: yoUQeg-JKzQ and 3Wt1rlfKDyc. All are logged in competitors.jsonl.
- The reviewer named further time-passing Shorts (see reviewer-hunt.json) that were not logged here.
- Hedged: the phrase is well covered, and the years-in-one-frame mechanism did not appear in the titles seen.

## Limitations
- Per-video analytics were not fetched (credits).
- Competitor videos were judged by title only (not watched).
- The engine isn't in this container and no storyboard frames were rendered.
- market.py was not run (lean mode).
- Concept scores come from the single combined reviewer.

