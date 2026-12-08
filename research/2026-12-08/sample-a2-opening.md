# A2 "Paying rent with my own walls" — sample opening (GATE TEST, not a production candidate)

Status: **NOT FOR PRODUCTION.** The concept failed `concept.py` in both rounds (best 26/35 < 28; premise_clarity 3 and
feasibility 3 below the critical 4). This opening exists only to exercise the hook, continuity, reveal, estimate and
review gates on the strongest idea of the day.

## 0. Concept validation
| Round | Angle | Judge total | Verdict |
|---|---|---|---|
| 1 | V2 hidden-landlord tiers (rejected script) | 19/35 | fail: premise 3, scroll-stop 3, feasibility 1 |
| 1 | A Rent Day in the Stone Age | 27/35 | fail: 1 point short |
| 1 | B Same leak, three tiers | 20/35 | fail |
| 1 | C Cave viewing euphemisms | 21/35 | fail: differentiation 1 (active "Cozy Means Small" series) |
| 2 (fresh judge) | A2 Paying rent with my own walls | 26/35 | fail: premise 3, feasibility 3 |
| 2 | A (re-scored blind) | 24/35 | fail |
| 2 | A3 Downsizing every month | 22/35 | fail |
Files: concepts.json, concept-judge-r1.json, concepts-r2.json, concept-judge-r2.json.

## Hook stress test (3 approaches for A2)
| # | Approach | Opening | Stop scroll (mute/sound) | Big on phone | Understood ≤ 1.5 s | Opens a question | Next beat keeps it | Depends on tiny detail |
|---|---|---|---|---|---|---|---|---|
| H1 | Visual situation | Tok hacks a painted chunk out of his own wall; Bru at the door, hand out, label BRU · LANDLORD; card RENT: 1 ROCK | yes / yes | yes (chunk + painting ≈ 45% of frame) | mostly — the card + open hand carry "rent" | yes: why wreck your own home? | yes: month 2 hole | no |
| H2 | Spoken bold line | Black frame, VO "My rent is one rock a month." then cut to the wall | weak mute / ok sound | n/a for 0.8 s | yes by ear only | mild | yes | no, but frame 0 is empty |
| H3 | Cold open at the end | Tok sitting in the open, roof gone, Bru waving "see you next month" | yes / yes | yes | no — the situation needs the setup | yes: how did he get here? | weak: flashback slows pacing | no |
**Chosen: H1** (only one that works with sound off and shows the situation in frame 0). Weakness kept on record: the
"rent" link relies on the card + Bru's hand; without them it reads as demolition.

## First 8 s (beat sheet: sample-a2.beats.json, beatcheck: 0 errors, 0 warnings)
| t | Picture | VO | Text | Sound |
|---|---|---|---|---|
| 0.0–0.3 | WS cave, mammoth painting fills back wall, Tok's chisel bites in | — | RENT: 1 ROCK | 0.00 chisel crack |
| 0.3–1.6 | chunk with painted mammoth leg breaks loose | "Rent is due." | | |
| 1.6–3.0 | Tok drops the chunk into Bru's palm | Bru: "See you next month." | | 1.95 thud in palm |
| 3.0–4.6 | same frame, one hole in the wall | "Month two." | MONTH 2 | 3.30 card slam · 3.90 crack |
| 4.6–6.2 | half the wall gone, wind lines | "Month six." | MONTH 6 | 4.90 slam · 5.40 wind |
| 6.2–8.0 | slow push-in 1.0→1.15 on Tok looking up: only the roof is left | (silence, intentional) | MONTH 12 | 6.30 slam, then silence |

## Reveal timeline (whole video, planned)
| t (s) | Viewer knows | Hidden | Clue (weak/strong) | Can they guess? |
|---|---|---|---|---|
| 0–3 | rent = a rock from his own wall | where the rocks go | weak: every chunk carries a piece of the painting | no |
| 3–8 | the cave is running out | what happens at the end | — | that the roof goes last: yes (intended tension) |
| ~11 | roof handed over | Bru's mountain | — | no |
| ~13 | pull-back: Bru's mountain shows the whole mammoth painting | — | reveal | — |
Risk (judge r2): the painting must be big from frame 0 or the reveal reads as "a pile of rocks".

## 4. Competitor insights (competitors.jsonl)
Rent comedy is active but small for animation: VIfH6Pczsu0 "Rent Day Every Month" (direct, ~32k, ≈5 months old);
LJW9cQDq-uM (loose, ~450k in ≈2 days) shows current adult demand for rent jokes; J8E45Van938 (direct, stone-age landlord,
4 views, <1 day). In the 12 logged videos, none uses "paying rent with your own home"; this appears to be an
underexplored angle, not a proven gap.

## 23. Production estimate (full ~20 s video, engine-built)
| Task | h |
|---|---|
| research | 0.5 (done) |
| scriptwriting | 1 |
| image_generation | 0 (engine) |
| video_generation | 0 (engine) |
| voiceover | 0.5 |
| editing (engine code: cave set with ~6 removable wall segments, painting split across segments, roof removal, mountain reassembly, timing) | 6 |
| sound_design | 1 |
| quality_control (renders, re-renders, review) | 1.5 |
| **recommended** | **10.5** · minimum 8 |
Simpler alternative (6 h): 3 months instead of 12, no painting reassembly — ends on Tok roofless and Bru's pile of
rocks. Trade-off: loses the only surprise, collapses to angle A (24/35). Over the 8 h budget → would need user approval.

## Review of this opening (sample-a2-review.json) — QC veto
Hook 10/15 · production 6/10 (re-quote 9 h) · retention 9/15 · hook stress FAIL · simulation FAIL · continuity: 2 blockers.
- Premise reads as vandalism until the chunk lands in Bru's palm at 1.6 s; Bru missing from the 0.0–1.6 shot text.
- Scale: a 45%-of-frame slab can't fit in a palm; month 2 shows 1 hole (should be 2); 12 payments vs wall + roof never defined.
- Pattern predictable by 4.6 s; 8–13 s has no open question; 13–20 s unplanned, no loop.
Diagnosis A C G H E → route: new concept (ledger.py reject). Checker upgrades made from what it missed: VO speakers,
caption read time, hook characters per shot, sfx inside lines, VO repeating captions, thin "underexplored" claims.
