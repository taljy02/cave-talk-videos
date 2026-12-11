# Daily research report — 2026-12-11

## Research completed
- research: ok
- concepts: ok
- script: ok
- review_r1: ok
- gate: ok

**Videos analysed:** 115 unique (verified: views/age as YouTube displays them) from 3 queries; 6 competitor records.

## Sources used
- youtube_search: ok
- youtube_channel_pages: ok
- youtube_watch_pages: unavailable (fetch failed after 1 tries (curl=0 http=302): https://www.youtube.com/watch?v=jN)
- youtube_trending_page: unavailable
- youtube_data_api: missing: needs an API key (request_credential) and googleapis.com allowed in the environment
- google_trends: missing: trends.google.com not allowed by the environment network policy
- reddit_discussions: missing: reddit.com not allowed by the environment network policy
- vidiq: check in-session with vidiq_balance (MCP; absent in scheduled sessions without connectors)
- youtube_analytics_own_channel: only via vidIQ channel_analytics when the account is authorised

## Concepts
| file | concept | approach | total /35 | verdict | failure reasons |
|---|---|---|---|---|---|
| concepts-moai.json | The Statues That Walked | surprising_twist | 27 | improve | competition |
| concepts-moai.json | Moai POV: The Walk Home | cinematic_mini_story | 20 | reinvent | audience_appeal, competition, execution_difficulty, premise, storytelling |
| concepts-moai.json | 1,500 People vs a Few Ropes | contradiction | 23 | reinvent | audience_appeal, competition, execution_difficulty, premise, storytelling |
| concepts-moai.json | Legend vs Lab | proven_format | 19 | reject | audience_appeal, competition, execution_difficulty, premise, storytelling |
| concepts-moai.json | They Carved Its Feet Off | unexpected_angle | 27 | improve | audience_appeal, execution_difficulty, premise |

## Scripts
- no script reached review today (see notes below)

## Logged today
- opportunities added: 2 reje-0027 The Statues That Walked; salv-0028 They Carved Its Feet Off (Moai)
- rejections logged: 1

## Agent usage
- 2 agent calls, 310,419 tokens recorded (0 without a token count), 0 failed/retried
  - review: 2 calls, 310,419 tokens

---

# Daily run 2026-12-11 (create-first, Friday)

## What happened
Three original ideas in the owner's new ancient-engineering format (Three.js kit, no characters):
- A. The Statues That Walked (Moai): developed.
- B. The Concrete That Heals Itself (Roman concrete): dropped; SciShow Short Wc7Q2UJ3WtE has 22M views (verified from search).
- C. The Dome That Never Fell (Pantheon): dropped; a8Fg6sO6Ero has 4.5M views (verified).
3 of 6 allowed searches used. Facts from the Wikipedia Moai article (fetched today).

## Decision
A was scripted (32.5 s, beatcheck and evidence pass) and **rejected at 64/100** (score.py). Combined reviewer: differentiation 2/5, unsupported_claim_as_fact. QC director: veto. "The island had almost no trees" is wrong for the period the statues were moved; the island was bare by European contact in 1722. No angle passed the concept gate (best 27/35). Per the North star, there was no fix loop on an average concept.

## Salvage
"They Carved Its Feet Off" (salv-0028): open on a chisel cutting a statue's base flat and ask why; the answer is that the curved base was only there to walk it. It needs the feet set up early and the legend hedged.

## Lessons
- Proven "how was it built" topics need a differentiating frame-0 question, not the known mechanism first.
- Date-check environmental facts (treeless at contact is not treeless during construction).

## Data gaps
No vidIQ or analytics in this run (Friday, no Monday analytics). Upload dates are *missing*. Google Trends and Reddit are not allowed by the network.

## Spend
2 agents (combined reviewer and QC director), about 310k subagent tokens (verified from agent results). USD not set (no research/costs.json).

## Emerging trends
None scanned (lean create-first run: no trend scan by design). Demand checks only: Moai movement (692k-3.6M videos), Roman concrete (22M Short) and the Pantheon dome (4.5M Short). All verified view counts from search pages.

## Strongest opportunities
1. "They Carved Its Feet Off" (salvage): a question-first frame 0 on a proven topic.
2. The ancient-engineering kit series itself: the Stonehenge and Great Pyramid videos are built and ready to publish; real viewer data from them should guide the next ideas.
3. "1,500 people on a sledge vs a few ropes" contrast as a hook device (verified estimate).

## Competitor findings
bB3SBeS-Vew "How Moai Statues 'Walked'" (692k, direct), YpNuh-J5IgE National Geographic (3.6M, direct), and small Shorts KNQSPYtors8 and VMCbuBl60cY (about 1.3k each). The reviewer also found other same-premise Shorts (rjHEqyoClH4, i-Qy7emRmhA, MN5dv8buF-k with the same title); these are listed in moai/review.json but were not logged in competitors.jsonl by this run. Hedged: the mechanism is well covered; the ending fact is less used.

## Limitations
Scheduled-style session without channel analytics; upload dates missing; concept scores come from the single combined reviewer (lean mode), not a separate blind judge; no frame-0 storyboard was rendered.

