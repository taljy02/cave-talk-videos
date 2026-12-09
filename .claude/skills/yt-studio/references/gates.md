# Quality gates — find the excellent idea BEFORE writing the script

Order matters: each gate is cheaper than the next. A weak idea dies at gate 1 in minutes, not after 20 reviews.

## 0. Learn first
`python3 $S/ledger.py lessons` — read every lesson and the most common failure types before choosing a topic.
A rejected concept is a training example, not proof that the whole topic is bad. Do not repeat a listed mistake.

## 1. Market check, then creative exploration, then concept validation (no script yet)
**1a. Market check** (§12) — `python3 $S/market.py research/<day> <keywords>` on the topic. Know whether the niche is
weak, oversaturated, emerging or healthy before judging ideas in it.

**1b. Creative exploration** — `python3 $S/opportunities.py revisit research/<day>` and `… list` first: stored hooks,
visual ideas, salvageable elements and competitor gaps are raw material. Then write **≥ 5 genuinely different
approaches**, each tagged with one `approach` from `concept.py` (unexpected_angle, humour, relatable_situation,
surprising_twist, visual_comedy, emotional_story, unusual_relationship, cinematic_mini_story, contradiction,
proven_format) — at least 4 different tags. Different premise, not different wording. Each = premise + frame 0 +
the question that keeps people watching + the payoff. Check each premise with `opportunities.py seen` — a concept
rejected before is only allowed back with a genuinely new angle.

**1c. Creative Breakthrough agent** (reviewers.md #12) gets the set *before* judging and returns, for the most
promising 2–3, one bolder version each (bigger visual, impossible-to-ignore opening, surprising payoff, share trigger).
Those versions join the set as extra angles. It does not score.

**1d. Independent judge** scores every angle on the seven questions (0–5, one evidence sentence each; differentiation
cites `competitors.jsonl`). The judge must not know which angles came from the Breakthrough agent.
`python3 $S/concept.py research/<day>/concepts.json` gives each angle one verdict:
| Verdict | Meaning | Next step |
|---|---|---|
| approve_for_development | ≥ 28/35, premise & scroll-stop ≥ 4, others ≥ 3, feasibility ≥ 2 | hook stress test (§2) |
| improve | ≥ 24, premise ≥ 3, interesting or reason-to-finish ≥ 4 | one iteration: Breakthrough agent upgrades it, a fresh judge re-scores (with ≤ 2 more angles) |
| reinvent | weak overall, but one element is excellent (a 5, or the judge names a salvage element) | save the element (`opportunities.py add salvageable/visual_idea/hook`), don't rewrite the concept |
| reject | fundamentally weak | never rewritten; logged as rejected_concept |
Every failing angle states its failure reasons: premise · audience_appeal · execution_difficulty · competition ·
storytelling. Difficulty alone never kills an idea (feasibility floor is 2): long builds go to production tiers (§8).
No winner after the iteration → next topic. Never raise scores by re-arguing with the same judge.

## 2. Hook stress test (3 openings for the winning angle)
Write three openings using three different approaches (e.g. visual situation, spoken bold claim, mid-action cold open).
For each, answer with yes/no + why:
1. Would it stop a scroll with the sound off? With the sound on?
2. Does it work on a 6-inch screen — is the key element big (≥ 20% of the frame) and on screen ≥ 1 s?
3. Does a viewer understand the situation in ≤ 1.5 s without reading small text?
4. Does it open a question the viewer wants answered?
5. Does the next beat (3–6 s) keep that question alive rather than answer it?
6. Does it depend on a tiny detail, a sub-second clue, or knowledge the viewer doesn't have? (yes = reject)
Keep the best; record all three with answers. Declare its `hook_elements` in the beat sheet — `beatcheck.py` rejects
anything < 20% of the frame or < 1 s on screen.

## 3. Beat sheet (the script's machine-checkable twin)
Every script ships with `research/<day>/<slug>.beats.json` (format in `scripts/beatcheck.py`): each beat's time, VO,
on-screen text, what is **shown** (counts of things that are spoken about), sfx times, clue strength, reveal flag,
static flag, and a reason for any intentional silence. Every spoken or written name goes in `cast` with when and
how it is introduced. Every VO line starts with its speaker ("Narrator: …", "Bru: …"); every `shot` names who is in
frame. `python3 $S/beatcheck.py <beats>` must exit 0 — it also rejects captions on screen < 1 s, hook characters missing
from their shots, and warns on sfx inside a line and VO that only reads the caption aloud.
The checker cannot judge scale (a "palm-sized rock" vs a 45%-of-frame slab) or running totals (holes per month) —
the Continuity Reviewer must.

## 4. Continuity reviewer (reviewer #11, reviewers.md)
Compares every spoken line and caption with what is on screen: character names, appearances, how many characters,
objects, quantities, locations, actions, timeline, clues, story details, scene-to-scene continuity. "Forty caves"
needs 40 visible caves or an unmistakable stand-in (a "×40" sign, a counter). A name in the ending must be introduced
earlier. Narration and picture never contradict each other.

## 5. Mystery & reveal timeline (scripts with a twist)
Write this table before the script:
| t (s) | what the viewer knows | what is hidden | clue shown (weak/strong) | can they guess yet? |
- Weak clue = noticed in hindsight. Strong clue = gives the answer away. **No strong clue before the reveal.**
- At least one weak clue, so the twist is logical in retrospect; the reveal must re-read the earlier clues.
- Check sound and text too: a "cha-ching" or caption can spoil a twist as easily as a picture.
- Don't over-hide: the viewer must always know *what situation* they're watching, only not *the answer*.
- Reveal lands before the channel's median AVD (research/performance) where possible.

## 6. Audio & pacing audit
Walk the beat sheet second by second: unnecessary silence (> 3 s no voice without a stated reason), repetitive
music, missing sound for a visible action, sfx on a word onset (masks it), unnatural dialogue (read aloud at speed,
≤ 3 words/s), static picture > 2.5 s without a reason, pacing changes nobody chose. Intentional silence is fine —
write why. Every audio choice must serve the scene.

## 7. Competitor evidence
Before ANY statement about competitors, run logged searches (yt_search.py … | tee -a searches.jsonl) for the angle's
own phrasing, not just the broad topic. Record every relevant result in `research/<day>/competitors.jsonl`:
`{"id","url","title","channel","upload_date_est" (fetch date − age_days, "≈"),"views","similarity":"direct|loose","difference"}`.
Direct = same premise/twist; loose = same topic, different idea. Then write differences concretely.
Never claim "unique", "nobody has", "0 videos": write "appears to be an underexplored angle in the N videos checked"
and cite them. "Underexplored" needs ≥ 30 logged results from ≥ 3 angle-specific queries; with less, say "unverified".
`python3 $S/evidence.py <package.md> research/<day>` rejects untraceable IDs, absolute claims and thin "underexplored" claims.

## 8. Production versions (never cut quality just to hit a deadline)
Three versions, each with hours per task (research, scriptwriting, image_generation, video_generation, voiceover,
editing, sound_design, quality_control — 0 if unused), total hours and an honest quality note:
- **premium** — the best this toolset can do.
- **optimised** — strong quality, less time (say exactly what is cut).
- **simplified** — minimum viable *without destroying the concept* (`"concept_intact": true`, or it isn't a version).
Count every new prop/background (20–60 lines of engine code each), every timed event, render/re-render passes and
review; quote against the real code. Pick `chosen` on quality grounds. Over the 8 h default budget is **not** a
rejection: `score.py` returns `approved_pending_budget` and the report asks the user to approve hours or pick another
version. Never promise 8 h for 24 h of work.

## 9. Pre-production simulation (before final review)
Play the finished video in your head, beat by beat, as a first-time viewer on a phone, and write one line per beat:
what they see, hear and think. Check: the opening makes sense · visuals read without explanation · every scene
connects · pacing holds · camera moves are achievable in the engine · sfx fit · the story stays coherent · the reveal
works · the ending delivers the opening's promise. For key scenes render a still storyboard frame with the engine
when time allows (`research/<day>/<slug>-board-*.png`). Problems found here are fixed before review.

## 10. Approval (score.py)
Concept / script / production group scores each ≥ 80% AND total ≥ 85 AND every critical check passes (concept gate,
beat sheet, evidence, hook stress, simulation, three production versions) AND no disqualifier AND no QC veto. A high
average never hides a failed check. Decisions: `approved` (exit 0) · `rejected` (1) · `approved_pending_budget` (2 —
quality passed, chosen version is over budget: ask the user; budget never rescues quality and never sinks it).

## 11. Rejection diagnosis
Every rejection is logged with `ledger.py reject` and diagnosed with one or more of:
A weak concept · B script execution · C weak hook · D visual storytelling · E production limits · F research ·
G continuity · H audience engagement.
**A → retire the concept (log it as rejected_concept, save any salvageable element), go back to gate 1.** Anything
else → keep the concept, fix execution (at most one loop) — a strong idea is never abandoned because its first
execution was poor. Record: idea, scores, weaknesses, reviewer feedback, why it failed, whether/what is reusable,
lessons for future scripts.

## 12. Niche & market analysis (before calling anything weak or unexplored)
`python3 $S/market.py research/<day> <keyword> …` over scan.jsonl (every daily scan) + searches.jsonl. Shorts and
long-form are judged separately. It reports sample size, age spread, median views, velocity, recent breakouts,
channel-relative outliers (vs the channel's other videos when known, else the format's 75th-percentile velocity) and
title patterns shared by several outliers. Classification: insufficient_evidence · weak_niche · oversaturated_format ·
emerging_opportunity · competitive_healthy. Rules:
- Never call a niche weak on < 40 videos from < 3 queries — run more logged searches first.
- In a healthy or emerging niche a failure is a concept or execution problem (diagnosis A/B), not a niche problem.
- Views alone are not evidence: compare against the channel baseline and video age; look for a pattern across several
  outliers, not one lucky video. Likes, comments, subscriber counts need vidIQ (`get_videos_by_ids`, `outliers`) —
  if no credits, say "not measured".
- Other platforms (vidIQ TikTok/Instagram tools) are separate audiences with different metrics; label them, never mix.
- Never claim a topic will go viral (`evidence.py` rejects it). Write a reasoned case: demand, momentum, gap, fit.

## 13. Creative opportunity database
`research/opportunities.jsonl` via `opportunities.py add` — types: successful_concept, rejected_concept, salvageable,
unexplored_angle, hook, visual_idea, format, competitor_gap. Every run adds what it learned (a rejected concept AND
its salvageable parts; strong hooks/visuals the judge praised; competitor gaps found in research). `revisit` brings
back stored *elements* when their topic becomes Emerging/Growing/Trending — never a whole rejected concept as-is.

## 14. Automation & weekly intelligence
Each scheduled run: `runlog.py preflight` (stop and report if it fails) → `runlog.py start daily` (exit 3 = duplicate,
stop silently) → workflow → `runlog.py finish daily ok|no_script|failed "<note>"` → commit research/.
Mondays first: `python3 $S/weekly.py` → research/weekly/<date>.md; fill "Recommended creative directions"; apply the
seed suggestions to research/seeds.json with judgement (keep ≥ 15 queries); send the user the summary.

## 15. Research sources, fallbacks & data labels
`python3 $S/sources.py status` at the start of every run → research/<day>/sources.json (which sources work today).
Fallback order — use the first that works, never stop the run because a paid source is down:
1. YouTube search pages (`sources.py search`, cached per day, logged to searches.jsonl — never repeat a query the same day).
2. YouTube channel pages (`sources.py channel` / `baseline <id>`) → channel median of its last ~30 uploads, same format.
3. vidIQ (only in a session that has the connector AND credits; check `vidiq_balance` first; ≤ 1 batched
   `get_videos_by_ids` per run) → exact upload dates, likes, comments, outlier scores.
4. YouTube Data API — only if the user adds a key (request_credential) and googleapis.com is allowed.
5. Google Trends / Reddit / industry reports — only if the environment allows the host; otherwise "missing".
YouTube Analytics of our own channel only via vidIQ `channel_analytics` when the account is authorised.
Label every number in notes, reports and packages: **verified** (read today; say "rounded as displayed" for YouTube's
"195K" / "6 days ago"), **estimated** (computed from verified numbers: velocity, ratio vs channel median), **inferred**
(a judgement from patterns), **missing** (no source today — write "missing", never fill it in). Exact upload dates and
likes are *missing* unless vidIQ or the Data API supplied them.

## 16. Staged agent use (cost control without weaker review)
Agents are spent only on work that survived the previous stage. Record every call:
`python3 $S/runlog.py agent <stage> <role> <tokens|-> ok|failed|retry` (tokens = the Agent result's subagent_tokens).
| Stage | When | Agents |
|---|---|---|
| 1 Research | every run | 0–1: scripts do the scraping/market maths; one Viral Strategist (#1) challenges the shortlist only if ≥ 2 topics are close |
| 2 Concept | best topic only | 2: Creative Breakthrough (#12) + one blind concept judge (scores all angles in one call; answers the shareability gate, priority.md §3); ≤ 1 improve iteration (Breakthrough + fresh judge) |
| 2b Creative panel | top ≤ 2 concepts rated approve_for_development, each with 3 openings + storyboard boards (storyboard.py) | 4: Viral Strategist (#1, demand from the subject-keyword market runs), Retention (#3, openings + story), Cinematic Director (#5, boards), QC Director (#10, may veto). Compact JSON replies. Only a concept the panel passes goes to stage 3 |
| 3 Script development | only a concept that passed the stage-2b panel | 5: Scriptwriter (#2), Retention (#3), Fact-checker (#9), Continuity (#11), QC Director (#10: hook stress + feasibility, may veto now) |
| 4 Final review | only a revised script with no A diagnosis and no stage-3 veto | full board: all 11 roles, fresh agents, + Breakthrough on the script if a blocker needs a new idea |
Lessons built in (2026-12-08): read **every** logged row for an angle, not only the top-viewed ones; run market.py on the video's
**own subject keyword** as well as any superset and report both; search the idiom an image literally depicts before calling it
fresh; render storyboard boards (`storyboard.py`, 9:16 + Shorts UI zones) **before** quoting hours.
Spend: `runlog.py cost [day]` after every stage. Reference point: the 2026-12-08 corporate script attempt took 18 calls / ~2.13M
subagent tokens (concept to stage 4). Reuse reliable logged research and unchanged reviewer outputs; prompts point to files instead of pasting them.
Rules: score.py is run on the **stage-4** scores (same gate as before: 85+, floors, checks, QC veto). One agent per role
per stage; a failed agent is retried once (`retry`), then that pass is done in-session and labelled `independent: false`.
Save every agent's output to research/<day>/ before using it; on a same-day retry reuse saved outputs whose input has
not changed instead of re-spawning. Use the smallest model that does the job only for mechanical checks (never for the
QC Director, the judge or the Breakthrough agent). A day that stops after stage 1 or 2 is a normal research day.

## 17. Health, failure & retries
Log each step: `runlog.py step <research|market|concepts|script|review_r1|revise|review_r2|gate|report|saved> ok|failed "note"`.
`runlog.py finish daily ok|no_script` checks the steps: anything missing → recorded as **partial** (exit 1), never ok.
`ok` needs the script steps too; `no_script` (no concept qualified) needs research, market, concepts, report, saved.
On a crash: `runlog.py finish daily failed "<error>"`, commit research/, report the error. `start` allows a retry
(max 3 attempts/day; a start left open > 3 h is closed as failed). After pushing: `runlog.py health` →
research/<day>/health.json (scheduled job, executed, research, agents, files, report, GitHub sync, duplicates).
Any FAIL → say it first in the report. The scheduled job itself is checked in-session with `get_trigger` (id in
research/schedule.json) and recorded in the report.

## 18. Daily report & monthly review
Every run ends with research/<day>/notes.md (sections: Emerging trends, Strongest opportunities, Competitor findings,
Why no script / Script decision, Limitations — all numbers labelled per §15) and `python3 $S/report.py` →
research/<day>/report.md (adds computed counts: videos analysed, sources, concepts + verdicts, scores, agent usage).
report.py exit 1 = report incomplete → fix before `step report ok`. No approved script is not a failed day.
Last day of the month (or the first run of a new month for the previous one): `python3 $S/monthly.py <YYYY-MM>` →
research/monthly/; review its inferred recommendations and apply the ones the evidence supports.
