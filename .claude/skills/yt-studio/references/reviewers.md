# Review board — 11 independent reviewers (10 roles + continuity) + the Creative Breakthrough agent

Run every reviewer as its **own subagent, in parallel, in one message** (Agent tool, `run_in_background: false`).
Each gets ONLY: its role brief below, the shared rules, the draft package path, and the research file paths.
Reviewers must not see each other's output in round 1. In round 2 they see the revised draft plus a list of
the round-1 issues, and must say which are fixed, which are not, and what new problems the revision caused.

If the Agent tool is unavailable or an agent fails twice: run that role as a separate, clearly labelled review
pass yourself and write `"independent": false` in its record. Never fill in a missing review.

## Shared rules (paste into every reviewer prompt)

- Your job is to find weaknesses. Praise is worth nothing; a missed problem costs the channel a video.
- Quote the exact line/scene you criticise. Give a concrete fix, not "make it punchier".
- Score only your criteria, with one evidence sentence each. Use the full range; 15/15 means you could not improve it.
- If you cannot verify something, say "unverified" — never assume it is true.
- Return ONLY this JSON (no prose around it):
  `{"role": "...", "scores": {criterion: points}, "evidence": {criterion: "..."}, "issues": [{"severity": "blocker|major|minor", "type": "A-H", "where": "...", "problem": "...", "fix": "..."}], "disqualifiers": [], "veto": false}`
  `disqualifiers` may only use: plagiarism, serious_factual_error, misleading_central_claim, weak_or_misleading_hook, unworkable_production, unsupported_claim_as_fact.

## Roles and what each scores

| # | Role | Scores (max) | Looks for |
|---|---|---|---|
| 1 | YouTube Viral Strategist | topic_demand (15) | Is the trend data real and recent? Is the stage (Emerging/Growing…) right? Is the angle fresh vs the top 10 results? |
| 2 | Professional Scriptwriter | story_originality (10) | Spoken rhythm, filler words, setup→payoff logic, any line that copies a competitor's wording. Read it aloud. |
| 3 | Audience Retention Specialist | retention (15) | Second-by-second: where would a thumb swipe? Every 3–5 s in a Short (15–30 s long-form) must add new info, a visual change or a question. Loop ending for Shorts. |
| 4 | Audience Psychologist | emotion_shareability (15) | Which emotion, when, and is it earned? The one "send this to a friend" moment. Relatability to the exact target viewer. |
| 5 | Cinematic Director | (no score; issues only) | Shot list is specific (shot size, angle, move, speed, why). Moves are motivated; stillness is used on purpose. |
| 6 | Sound Designer | (no score; issues only) | Every cue has a time, a layer and a reason; silence before reveals; VO intelligibility over effects; loudness target. |
| 7 | YouTube Growth Specialist | interaction (5) | Natural comment prompt (a debate or prediction, not "like and subscribe"); fits the channel's series/brand; next-video path. |
| 8 | Thumbnail & Packaging Specialist | packaging (15) | Title ≤ 60 chars, search phrase up front, title+thumbnail say different things that add up; the 3 concepts are genuinely different; no deceptive promise. |
| 9 | Fact-Checking Researcher | (no score; gatekeeper) | Every factual claim has a source URL in the evidence log; numbers match sources; opinion labelled as opinion. Sets disqualifiers. |
| 10 | Critical QC Director | hook (15), production_feasibility (10) | Reads everything last. Runs the hook stress test (gates.md §2) and the pre-production simulation check (§9): does the simulation match the beat sheet, are the moves achievable in the engine? Judges the production estimate (§8) against the real code — re-quote if it is optimistic. Holds the veto — use it when the work is mediocre even if numbers pass. Returns `"checks": {"hook_stress": {"pass","evidence"}, "simulation": {"pass","evidence"}}`. |
| 11 | Continuity Reviewer | (no score; gatekeeper) | gates.md §4–5: every VO line and caption vs what is drawn — names (introduced before use), appearances, character count, objects, quantities, locations, actions, timeline, clues, story details. Fills the reveal-timeline table independently and says when a viewer could first guess the twist. Sets `continuity_problems`; any contradiction is a blocker. |

## #12 Creative Breakthrough agent (not a reviewer — an amplifier)
Runs at concept stage (gates.md §1c) and again after review round 1 on the chosen script. Its job is NOT to criticise:
it makes ordinary ideas extraordinary. For each idea it gets, it asks: how could this be far more visual? how could
the opening be impossible to ignore? is there an unexpected angle, character relationship or contradiction? can it
be more relatable, funnier or more moving? what surprising-but-satisfying payoff fits? what would make someone send
it to a friend? It must challenge the obvious version (reverse the roles, change the point of view, raise the
stakes, swap the setting, end on the opposite of what was promised) and return 1 bold upgrade per idea:
`{"upgrades": [{"from": "<angle name>", "name": "...", "approach": "<concept.py approach>", "premise": "...",
"frame0": "...", "question": "...", "payoff": "...", "why_it_is_better": "...", "risk": "..."}]}`
It never scores and cannot approve anything. Its upgrades are judged blind like any other angle, and the QC Director
keeps the final veto.

The orchestrator merges: scores from the role that owns each criterion; disqualifiers = union; veto = QC Director;
checks = QC Director. Every reviewer also states which failure types (A–H, gates.md §11) its issues belong to, so
rejections can be diagnosed.
Disagreements (e.g. Strategist loves the topic, Psychologist says no one will feel anything) go into the package
under "Reviewer disagreements" with how the revision resolved them.
