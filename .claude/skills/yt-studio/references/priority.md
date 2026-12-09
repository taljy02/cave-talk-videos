# NEXT PRIORITY: find and develop a winning toxic-boss concept

Set by the owner on 2026-12-09. **Every run (scheduled or by hand) works on this brief until it ends in an approved
script, or in a documented "none passed" with a recommended next research direction.** When it is done, mark it
`Status: DONE (<date>, <outcome>)` below and the normal daily topic choice resumes.

Status: **DONE (none passed, 2026-12-09)** — see research/2026-12-09/toxic-boss-report.md. Starting point: research/2026-12-08/notes.md, section "Toxic boss concept round (paused…)".

**The goal is not to write a script quickly.** It is to find an original, highly engaging concept with genuine audience
demand. Never manufacture an approval: the 85/100 bar, every automatic disqualifier and the QC Director veto stay exactly as they are.

## 1. Deeper market research (stage 1: scripts plus at most 1 agent)
Investigate the toxic-boss / toxic-manager niche across these subjects:
successful Shorts · successful long-form · animated workplace comedy · toxic boss behaviour · workplace manipulation ·
ridiculous management decisions · corporate jargon and frustrations · relatable employee experiences · boss-versus-employee humour.
- Run **one logged query per subject, at least 9 in total** (`sources.py search`). **Reuse** today's and earlier logged rows where
  they are still reliable (≤ 7 days old for Shorts velocity, ≤ 30 days for long-form). Say which rows were reused.
- `market.py` on **each subject's own keyword**, not only a flattering superset. Report every run side by side (lesson from 2026-12-08).
- **Read every row** of every relevant query, not just the top-viewed ones. Small direct competitors hide at the bottom.
- For each subject, record the strongest outliers: title pattern, thumbnail/cover pattern (describe it, or `vidiq_get_images`
  if credits allow), views, upload date (estimated, or missing), channel baseline (`sources.py baseline <id>` for the top 3–5), and
  audience reactions (vidIQ `video_comments` / `comment_insights` only if credits allow, otherwise "not measured").
- Log competitors with URLs in competitors.jsonl as `"angle": "toxic/<subject>"`, `direct` vs `loose`. **Never claim originality**:
  hedge per gates.md §7.
- Output: `research/<day>/toxic-market.md`, a table per subject (n, queries, class, median, breakouts, top outliers, title/cover
  patterns, what audiences react to), plus a ranked list of the subjects with the strongest engagement.

## 2. At least 7 substantially different concepts
Explore, among others: extremely toxic bosses · absurd workplace rules · manipulative management · credit theft · ridiculous
productivity demands · corporate jargon taken literally · employees out-smarting unreasonable bosses · unexpected prehistoric
workplace situations · humorous but relatable power dynamics.
- **Do not force every idea into a caveman format.** For each concept, say whether the prehistoric setting improves it, or whether
  another approach would be stronger. Options include the engine's modern cast (boy, guy, crush, mum, teacher, lady), a split-screen
  modern/cave comparison, or a pure visual metaphor. Flag brand fit (brand.md) honestly. A non-caveman concept is allowed, but the owner decides.
- Each concept: premise · why it is immediately understandable · the visual engine (what is funny to *look at*) · nearest
  competitors (ids) · the reused stored elements (`opportunities.py revisit`/`list`: salv-0022 literal jargon, visu-0013 score
  cards, hook-0015, etc.) · `opportunities.py seen` check.
- Carry forward from the paused round only what survived: Purpose: Unknown / Sun Still Up / Tiny Thing (r2, not yet judged),
  and the r1 salvage elements. Re-judge them blind alongside the new concepts; never re-argue an old score.

### 2a. Creative diversity (owner, 2026-12-09)
Each subject's concepts must use **materially different storytelling mechanisms**, not different jokes or props on one mechanism.
Tag every concept with its emotional engine: recognition · surprise · injustice · escalation · reversal · absurdity · empathy ·
satisfying revenge. **A set of 7 uses at least 5 engines, and no two concepts share both an engine and a mechanism.**
Tag the visual approach too (caveman / modern cast / split-screen / pure metaphor). Use cavemen only where they strengthen the story.
When a round fails, the next round explores **different territory** (a new engine, mechanism or visual approach), not tweaks of the
failed ideas. Protect quality in both directions: the bar never drops, and caution is not a substitute for searching harder for
stronger, less obvious ideas.

## 3. Shareability gate (part of the concept judge's brief)
For every concept the judge answers yes/no + why:
1. Would someone who has had a terrible boss send this to a colleague? Who exactly, with what message?
2. Would a viewer recognise their own workplace in it?
3. Does it make people laugh, feel understood, or want to comment? Which one, and at which second?
4. Is it a generic workplace joke the audience has seen hundreds of times? Cite the logged rows that make it generic.
A concept that fails question 1 or question 4 cannot be approved, whatever its score.

## 4. Exceptional openings (for the strongest ≤ 2 concepts only)
Three different opening approaches per concept, each shown as an **actual visual sequence**, not a written hook:
- 0–1 s: one frame that communicates the situation visually (sound off, 6-inch phone).
- 1–5 s: what changes to make the viewer curious.
- 5–30 s: the developments that keep coming (a new beat every 2–4 s).
Each opening gets a storyboard strip (§6) plus the six hook-stress questions (gates.md §2).

## 5. Visual storytelling
Exaggerated expressions, physical comedy, unexpected visual metaphors, motivated camera moves, strong visual punchlines,
detailed sound design (cue sheet: time / layer / level / reason), fast but readable editing, memorable reactions.
**No talking-heads animation: every scene states its visual purpose.** Write production.md scene blocks for every beat.

## 6. Feasibility: storyboard BEFORE estimating
- `python3 $S/storyboard.py <board.json> <out.png>` renders 9:16 boards with the Shorts UI safe zones overlaid (see
  the script's docstring). Draw frame 0, the key escalation, the payoff and the loop frame **before** quoting any hours.
  If the engine (~/stickman-20s) is available, render real stills from it instead and say which was used.
- Check on the boards: character consistency (same scale and design in every shot), composition (does everything fit in 1080 px wide;
  nothing under the right-hand button column or the bottom caption band), visual clarity at phone size, animation complexity (new rigs vs reused
  cast/props), shot continuity (axis, sightlines, counts), and sound requirements.
- **Human-style visual clarity review (required; the automated check is not enough).** The Cinematic Director answers each question
  yes/no with a reason, looking at the PNG boards:
  1. Can someone understand the premise with the sound off?  2. Is the central visual readable on a phone?
  3. Is the first frame immediately intriguing?  4. Is the visual payoff obvious and satisfying?
  5. Does each frame communicate something new?  6. Is the composition cinematic, not merely technically compliant?
  Any "no" is a blocker for that board. **A storyboard never passes just because its elements fit the safe area.**
- Then give premium / optimised / simplified versions per gates.md §8, quoted against the boards.

## 7. Independent review (existing system, staged)
- Creative Breakthrough agent: unconventional alternatives (concept stage).
- Viral Strategist: market demand, using the subject-keyword market runs.
- Retention Specialist: challenges the opening and the storytelling.
- Cinematic Director: challenges the visual execution, using the boards.
- QC Director: final veto authority at every stage.
85/100 minimum, all automatic disqualifiers, every critical check. Unchanged.

## 8. Cost efficiency (gates.md §16, staged)
The 2026-12-08 corporate script attempt used 18 agent calls, about 2.13M subagent tokens. Target for this brief: **≤ 1.2M tokens up to the
concept decision**, without lowering any threshold.
- Stage 1, research screening: scripts plus ≤ 1 agent. Reuse reliable logged rows.
- Stage 2, concepts: 1 Breakthrough + 1 blind judge (shareability gate included) + ≤ 1 improve iteration (Breakthrough + fresh judge).
- Stage 2b, creative panel for the **top ≤ 2 concepts only**: Viral Strategist, Retention, Cinematic Director, QC Director.
  Each reviewer gets the concept, the 3 openings and the boards, and a word limit for the reply. Each runs once. QC may veto.
- Stage 3 / stage 4: only for a concept that passes stage 2b. Unchanged from gates.md §16.
- Prompts point to files instead of pasting them; replies are compact JSON with no prose; a reviewer whose input has not changed is reused, not re-run.
- Track spend: `runlog.py agent … <tokens>` for every call, then `runlog.py cost [day]` (tokens per stage, plus approximate cost when
  research/costs.json gives a rate). Report both in the deliverable.

## 8b. Recoverable agent failures (usage limits, API errors)
Before each agent call: `runlog.py pending add <id> <stage> <role> <input file>`, saving the exact prompt and inputs to that file.
On success: `pending done <id>` + `agent … ok`. On failure: `pending fail <id> "<reason>"` + `agent … failed`; the stage stays
**incomplete**. Every run starts with `runlog.py pending list` and resumes open calls first. Saved outputs of completed calls and logged
research rows are reused, never redone. **A missing review is never a pass; a score is never invented or substituted.**

## 8c. Cost accounting
`runlog.py agent <stage> <role> <tokens> <status> <model> [in] [out]`. The Agent tool reports one total per call, so input/output
splits are "not available" unless a tool reports them. USD is shown only when research/costs.json has a rate **and** a source,
and the token accounting is complete (otherwise it is labelled unreliable). Compare each run with the 2026-12-08 baseline:
28 calls, ~3.33M subagent tokens.

## 9. Final deliverable: research/<day>/toxic-boss-report.md (publish as an artifact if the owner asks)
1. Research findings  2. Evidence of market demand (labelled numbers)  3. Competitor examples + URLs (direct / loose)
4. Seven different concepts  5. Scores + rejection reasons  6. The strongest recommended concept  7. Three alternative hooks
8. A visual opening storyboard (PNG boards)  9. Production feasibility (3 versions)  10. Agent feedback (per role, independence flag)
11. Final viral score: score.py total if a script was reviewed, otherwise the concept score and the panel verdict, clearly labelled as not a script score.
- **A concept passes stage 2b** (approve_for_development + shareability gate + no QC veto): proceed to the complete original
  script and cinematic production package (stages 3–4, package-template.md, score.py ≥ 85).
- **None passes**: explain why per concept, log rejections and salvage, and recommend the next research direction with evidence.

## 10. Definition of done (only these two outcomes close the brief)
1. An approved script that passes every required review and check (score.py approved or approved_pending_budget, all gates, no veto); or
2. A documented "none passed" covering what was tested (concepts, engines, visual approaches, scores), why each failed, **what creative
   territory remains unexplored**, and the strongest recommended next direction with evidence.
An interrupted, partial or usage-limited run is **not** done: it leaves open `pending` calls and the brief stays OPEN.
