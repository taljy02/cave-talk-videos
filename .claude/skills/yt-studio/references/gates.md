# Quality gates — find the excellent idea BEFORE writing the script

Order matters: each gate is cheaper than the next. A weak idea dies at gate 1 in minutes, not after 20 reviews.

## 0. Learn first
`python3 $S/ledger.py lessons` — read every lesson and the most common failure types before choosing a topic.
A rejected concept is a training example, not proof that the whole topic is bad. Do not repeat a listed mistake.

## 1. Concept validation (no script yet)
For one promising topic write **≥ 3 angles** that differ in premise, not just wording (e.g. different situation,
different twist, different format). Each angle = one-sentence premise + what frame 0 shows + the question that keeps
people watching + the payoff.

Score each 0–5 on the seven questions in `scripts/concept.py` (interesting · premise_clarity · scroll_stop ·
reason_to_finish · differentiation · visual · feasibility), with one evidence sentence each. Differentiation evidence must
cite rows in `competitors.jsonl` (§7). **Scores come from an independent judge agent** that sees the angles and the
research files, not from the author.
`python3 $S/concept.py research/<day>/concepts.json` → winner, or exit 1 = reject the topic and take the next one.
Pass: ≥ 28/35, every question ≥ 3, premise_clarity / scroll_stop / feasibility ≥ 4.
**One concept iteration allowed:** if no angle passes but the best is within 3 points, write ≤ 2 new angles that fix the
judge's named weaknesses and have a *fresh* judge score them together with the best old angle (blind to the old
scores). Still no winner → next topic. Never raise scores by re-arguing with the same judge.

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

## 8. Production estimate
Hours per task: research, scriptwriting, image_generation, video_generation, voiceover, editing, sound_design,
quality_control (0 if unused) + min_h, recommended_h, and a **simpler alternative** with hours and quality trade-offs.
Count every new prop/background (20–60 lines of code each), every timed event, render/re-render passes and review.
Default budget 8 h. Over budget → make the simpler version, or ask the user to approve the budget. Never promise
8 h for 24 h of work.

## 9. Pre-production simulation (before final review)
Play the finished video in your head, beat by beat, as a first-time viewer on a phone, and write one line per beat:
what they see, hear and think. Check: the opening makes sense · visuals read without explanation · every scene
connects · pacing holds · camera moves are achievable in the engine · sfx fit · the story stays coherent · the reveal
works · the ending delivers the opening's promise. For key scenes render a still storyboard frame with the engine
when time allows (`research/<day>/<slug>-board-*.png`). Problems found here are fixed before review.

## 10. Approval (score.py)
Concept / script / production group scores each ≥ 80% AND total ≥ 85 AND every critical check passes (concept gate,
beat sheet, evidence, hook stress, simulation, estimate) AND no disqualifier AND no QC veto. A high average never
hides a failed check.

## 11. Rejection diagnosis
Every rejection is logged with `ledger.py reject` and diagnosed with one or more of:
A weak concept · B script execution · C weak hook · D visual storytelling · E production limits · F research ·
G continuity · H audience engagement.
**A → retire the concept, go back to gate 1 with a new angle.** Anything else → keep the concept, fix execution
(at most one loop). Record: idea, scores, weaknesses, reviewer feedback, why it failed, whether/what is reusable,
lessons for future scripts.
