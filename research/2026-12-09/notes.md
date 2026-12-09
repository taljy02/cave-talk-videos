# 2026-12-09: Toxic-boss priority run (continuation of 2026-12-08)

Brief: `.claude/skills/yt-studio/references/priority.md`. Concept rounds r1 and r2 ran on 2026-12-08 (`research/2026-12-08/toxic/`). Today covered:
- resuming the r2 blind judge;
- research for the credit-theft angle;
- the creative panel;
- stage 3 and the v2 revision;
- the stage-4 full board.

## Emerging trends
- **Toxic boss.** market.py on 2026-12-08 found 87 videos from 6 queries, median 4,300 views, classed **emerging_opportunity** (verified; re-confirmed by the stage-4 fact-checker).
- **Credit theft.** 75 Shorts from 4 queries, median 952 views, 6 of 61 recent videos at ≥10k views/day, classed **competitive_healthy** (verified by the stage-4 viral strategist and fact-checker). Recent breakouts: R0ASfM_gWpc at 99k in 3 days and xfYN1KSeWDc at 312k in 21 days (verified).
- **Cave art.** Content around cave art is picking up (verified):
  - 3rkgYmrkrz0, "CREDIT THE ANCIENT GIRLIES #cavepaintings #hands", 65k in 5 days;
  - OL-ylVMz4hU, the Banksy fake caveman art at the British Museum, 188k in 0.7 days.

## Strongest opportunities
- **A straight credit-theft office gag with the real boss character Dun.** The demand is real and recent (verified). Our weakest point was relatability, not demand.
- **Salvage: the hand-size proof gag** (salv-0024). It needs Dun on screen, a single truth line, and one rigged hand instead of about 17 hand-drawn assets.
- **Sun Still Up** (27/35, improve). The salvage note is "Dun just walking home while every bush freezes". It's a cheap, visual idea that is still unexplored.

## Competitor findings
- The title template "My Boss Took Credit…" is saturated. R0ASfM_gWpc, hNKcV2uQdaE and I_szmc8LGek all use it (verified).
- Searchers use the phrase "When your BOSS takes credit for your work" (548k views) and "When your manager takes your credit" (312k) (verified).
- Handprint-as-signature already has two small explainers: BJ94rswXTOE and B2YN2zcXAew. On top of that come the 65k hand-stencil credit Short and the 188k Banksy cave-art museum Short, which we missed until stage 4.
- Caveman framing has no demand of its own: Vp14VhJZchY has 262 views and epG17JABjwc has 41 (verified).

## Script decision
**Purpose: Unknown v2 is rejected. score.py gives 72/100** (`research/2026-12-09/score-purpose-unknown.json`).

Scores by criterion:

| Criterion | Score |
|---|---|
| Hook | 10/15 |
| Topic demand | 10/15 |
| Story originality | 8/10 |
| Retention | 14/15 |
| Emotion and shareability | 10/15 |
| Interaction | 4/5 |
| Packaging | 11/15 |
| Production feasibility | 5/10 |

Check results:
- Failed: hook_stress and simulation.
- Passed: concept gate, beat sheet, evidence and estimate.
- Five blockers: three from continuity, one from cinematic (clarity Q5 = no) and one from QC (the frame-0 sizes overstated).

There was no veto and no disqualifier. I chose not to run a second revise-and-review loop. The gap is 13 points, and it is structural:
- relatability (the boss is not on screen; there is no truth line);
- production cost (10–17 h against the 8 h budget);
- the hook image.

Patching boards would not credibly close it, and the brief says not to manufacture an approved concept.

## Limitations
- The animation engine is not in this container, so the production estimates are judgements by the QC reviewers (labelled estimated).
- The Wikipedia fact fetch was refused by the session permission classifier. Because of that, the video makes no factual claim.
- Agent cost is logged as a single total per call; no input/output split is available.
- The coordinator session's own tokens are not counted.
- There is no USD rate in research/costs.json.
- Free-model trial (not part of the score): one sound-designer review ran through FreeLLMAPI via Groq's gpt-oss-120b, using 6,174 tokens. It found about 4 of the official reviewer's 6 issues and missed the voice-casting error. See `purpose-unknown/freellm-trial/comparison.md`.

## Addendum: create-first script "Let Him Hold It" (owner request, lightweight mode)
- **Ideas:** I wrote three ideas before any searching: Let Him Hold It, The Presenter, Sun Still Up. Only the first was developed.
- **Searches:** 2 targeted searches.
- **Reviews:** one combined review (v1), one fix pass, one final QC (v2).
- **Result:** score.py rejected it at **65/100**.
  - Concept 24/35, which fails the gate.
  - Hook 11, below the floor of 12.
  - The simulation check failed: in the 2D roll, Tok is in the boulder's path, and rotating Dun's rig with the boulder is unverified.
- **Production:** the optimised estimate is 7.0 h, within budget. Package: `let-him-hold-it.md`.
- **Spend:** 2 subagent calls, 225,260 tokens. That is about 8% of the full-pipeline run earlier today (2.85M).
- **Schedule:** the scheduled task is now Mon/Wed/Fri at 10:47 London, in create-first lightweight mode.
