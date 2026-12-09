---
name: yt-studio
description: Daily YouTube viral-intelligence and script-production pipeline for The Cave Talk - scan trends with view-velocity scoring, classify niches on meaningful samples, explore 5+ creatively different approaches with a Creative Breakthrough agent, judge concepts as approve / improve / reinvent / reject, stress-test hooks, machine-check continuity/reveal/pacing/evidence, run an 11-agent critical review board twice, offer premium/optimised/simplified production versions, and approve only scripts scoring 85+/100 that pass every critical check; keeps a creative opportunity database, rejection lessons, a run log with health checks, labelled multi-source research with fallbacks, staged (cost-controlled) agent use, a daily report, a weekly intelligence report and a monthly performance review. Use for "daily research", "find what's trending and write me a script", "weekly report", "production package", or when the daily scheduled run fires.
---

# YT Studio — research → script → review → approve

## North star (owner's final direction, 2026-12-09 — overrides anything below that conflicts)
The goal is **excellent videos that get made and published**, not research volume. Success = videos shipped, retention,
shares, engagement, channel growth — never searches, agents, reports or tokens.
- **Create first, analyse second.** Start each run by inventing ideas from the cast, brand and everyday 20-something life;
  use research only to sanity-check demand and avoid copying (≤ 6 searches). Be original, not trend-chasing.
- **The first 2 seconds decide everything.** An idea needs a frame-0 image that makes a stranger stop, feel, laugh or wonder.
- **Simple beats complicated.** One clear idea, executed with real care in picture, sound and timing. Cheap to make is a feature.
- **Kill average ideas fast.** If no concept is clearly strong after one round, stop and save the salvage — don't revise an
  average idea through more rounds. At most one revise loop on a script, ever.
- **Spend little.** Target ≤ 1M subagent tokens per run: one concept judge, the stage-3 five, one final board. Skip the
  stage-2b panel unless the concept is borderline. Don't buy certainty about virality — it doesn't exist.
- **Once an idea is strong and approved, stop analysing and make it.** A run that leaves an approved, makeable script beats
  three runs of research.
- **Learn from real viewers.** After publishing, pull our own analytics where authorised (step 4) and let real retention,
  shares and growth outrank reviewer predictions in the ledger lessons.
- **No more architecture.** Don't add scripts, gates or agents; improve the videos.

Quality over quantity: **if nothing reaches 85/100, deliver no script** and say why.
Never fabricate data, sources, quotes, stats or reviews. Label every number *verified* (read from a source) or *estimate*.

Files (all paths relative to the repo root):
- `scripts/trends.py` trend scan + velocity + opportunity score/stage · `scripts/score.py` approval gate · `scripts/ledger.py` history, duplicate check, rejection database, lessons
- `scripts/market.py` niche classification + outliers vs baselines · `scripts/opportunities.py` creative opportunity database · `scripts/runlog.py` preflight, duplicate/retry guard, steps, agent usage, health · `scripts/weekly.py` weekly intelligence draft
- `scripts/sources.py` source status + fallbacks + per-day cache + channel baselines · `scripts/report.py` daily report · `scripts/monthly.py` monthly review
- `scripts/storyboard.py` 9:16 storyboard boards with Shorts UI safe zones (before any estimate) · `references/priority.md` the current standing priority
- `scripts/concept.py` concept verdicts (approve / improve / reinvent / reject) · `scripts/beatcheck.py` hook size / continuity / reveal / pacing · `scripts/evidence.py` traceable IDs + no unsupported uniqueness claims
- `references/gates.md` **the quality gates — read before every run**
- `references/craft.md` hooks/retention/psychology/script rules · `references/production.md` scene-direction standard + feasibility of our real tools
- `references/brand.md` style guide · `references/reviewers.md` the 11-agent board · `references/package-template.md` the 27-section deliverable
- Data: `research/seeds.json` (niche queries — edit to change focus) · `research/YYYY-MM-DD/` daily output · `research/ledger.jsonl` · `research/rejections.jsonl` · `research/opportunities.jsonl` · `research/runs.jsonl` · `research/weekly/` · `research/monthly/` · `research/performance/` · `research/schedule.json`

S = `.claude/skills/yt-studio/scripts`

## Daily workflow

**Standing priority:** if `references/priority.md` says `Status: **OPEN**`, every run works on that brief (it replaces steps 1–2's open
topic choice and adds a deeper research pass, ≥ 7 concepts, a shareability gate, 3 openings as storyboards and the stage-2b creative panel).
Same bars, same gates; see its §9 for the deliverable.

0. **Start** — `git pull --rebase -q origin main` · `python3 $S/runlog.py preflight` (fail → report, stop) · `python3 $S/runlog.py start daily` (exit 3 = already ran / running / 3 failed attempts → stop without a report) · `python3 $S/sources.py status` (gates.md §15). On Mondays first run the weekly report (§14); on the 1st of a month the monthly review for the previous month (§18). Agents are staged (§16): log every call with `runlog.py agent`; log every step with `runlog.py step` (§17). Read `ledger.py lessons`, gates.md and this week's `research/weekly/` report; don't repeat a listed mistake.
1. **Trend scan** — `python3 $S/trends.py research/seeds.json` → `research/<today>/trends.md`. Exit 2 = YouTube unreachable: stop, report it, deliver nothing. Partial errors are listed in the file; mention them.
   Add 3–5 fresh seed queries from what the scan surfaced (rising phrases in fastest-video titles) and re-run them if they look promising.
2. **Shortlist 3 topics**: stage Emerging/Growing first, then Trending; skip Saturated unless there's a genuinely new angle; add any topic `opportunities.py revisit` brings back. `python3 $S/ledger.py check "<topic>"` — skip duplicates of recent scripts. Run `market.py` on each (gates.md §12) — never drop a niche on insufficient evidence.
   Ad-hoc searches: always `python3 $S/sources.py search "<q>"` (cached + logged to searches.jsonl) and cite only IDs that are in trends.json, searches.jsonl or competitors.jsonl. Channel-relative claims: `sources.py baseline <id>`. Label numbers verified / estimated / inferred / missing (§15). `runlog.py step research ok` then `step market ok`.
3. **Verify with vidIQ** — only if the vidIQ tools exist in this session (scheduled runner sessions may have none: then mark exact dates/likes *missing* and go on) (check `vidiq_balance` first; each call ≤ 50 IDs = 5 credits): one `vidiq_get_videos_by_ids` on the shortlist's fastest videos → real tags, descriptions, `outlierScore`, `vph`. No credits → say so and continue on scraped data, marked unverified.
4. **Learn from our own channel** — `vidiq_user_channels` (free) then, at most weekly, `vidiq_channel_analytics` `report: top_videos` → save to `research/performance/<date>.json`. Compare with earlier predictions in the ledger.
5. **Creative exploration + concept gate** (gates.md §1, §7, §13) — for the best topic: logged competitor searches → `competitors.jsonl`; stored opportunities; ≥ 5 diverse approaches; Creative Breakthrough agent adds bolder versions; independent judge scores blind; `python3 $S/concept.py` → approve / improve / reinvent / reject per angle. Follow its `next_step` (one iteration for "improve"; save "reinvent" elements; never rewrite "reject"). All 3 topics fail → deliver no script today, log why. `runlog.py step concepts ok` either way (stage 2 = Breakthrough + one judge).
6. **Hook stress test** (§2) — 3 openings, 6 questions each, keep the best.
7. **Reveal timeline** (§5) if there's a twist, then the **script** (craft.md) + **beat sheet** (§3); `python3 $S/beatcheck.py` must exit 0.
8. **Production** — scene blocks per production.md + **three production versions** (premium / optimised / simplified, §8).
9. **Packaging** — 3 titles, 3 cover concepts that pair with them (brand.md); a chosen cover must be a real frame or a built image.
10. **Fact & evidence log** — every factual claim → source fetched today, or cut it. `python3 $S/evidence.py <package> research/<today>` must exit 0.
11. **Simulation** (§9) — beat-by-beat viewer simulation; storyboard stills for key scenes when time allows. Fix what it finds.
12. **Review round 1 (stage 3)** — spawn the 5 stage-3 specialists (#2, #3, #9, #10, #11; gates.md §16) in parallel. Save to `research/<today>/review-r1.json`. `step script ok`, `step review_r1 ok`. Failed agent → retry once → else run that pass yourself labelled `independent: false`.
13. **Diagnose & revise** — tag every blocker/major A–H. Any A (weak concept) → stop, log the rejection, go back to step 5 with a new angle (once per run). Otherwise run the Creative Breakthrough agent on the script, fix every blocker and major (taking its upgrades only where they fix a problem); log disagreements and how you resolved them; re-run beatcheck + evidence.
14. **Review round 2 (stage 4)** — the full board: all 11 roles, fresh agents, on the revised draft + round-1 issue list → `review-r2.json`. `step revise ok`, `step review_r2 ok`.
15. **Gate** — merge round-2 into `research/<today>/review.json` (scores by owner role, disqualifiers = union, veto + checks = QC Director, plus paths to concepts.json, beats, package, research dir, and the estimate); run `python3 $S/score.py research/<today>/review.json`. Exit 1 = rejected; exit 2 = approved on quality, chosen production version over budget → ask the user to approve hours or pick another version. Do not adjust scores to make it pass; at most ONE more revise+review loop, then reject. `step gate ok` (the gate ran, whatever it decided).
16. **Package** — fill `references/package-template.md` → `research/<today>/<slug>.md` (approved or rejected).
17. **Log** — approved: `ledger.py add` with a prediction + `opportunities.py add successful_concept`. Rejected: `ledger.py add` AND `ledger.py reject` (diagnosis, reusable parts, lessons, §11) AND `opportunities.py add` for the rejected concept and each salvageable hook / visual / angle / competitor gap (§13).
17b. **Spend** — `python3 $S/runlog.py cost` → agent calls and subagent tokens per stage (approximate USD when research/costs.json has a rate); put it in notes.md and the report.
18. **Report** — write `research/<today>/notes.md` (§18 sections, labelled numbers; if no script: why, and what would change that), run `python3 $S/report.py` (exit 0 required) → `step report ok`.
19. **Save & finish** — commit + push `research/` (the container is wiped) → `step saved ok` → `runlog.py finish daily ok|no_script|failed "<one line>"` (it refuses ok if a step is missing) → commit + push again → `runlog.py health` (any FAIL goes first in the report). On any crash: `finish daily failed "<error>"`, push, report.
20. **Tell the user** in ≤ 10 lines (link research/<today>/report.md): top 3 opportunities with the reasoned case (never "will go viral"), the concept verdicts, the final decision + score (+ budget question if pending), link to the package, data gaps.

## Experiments (when a video is approved)
Change one variable at a time vs the channel's last comparable video (hook type, length, title style, cover). Record the
variable in the ledger entry (`"experiment": "hook=cold-open vs relatable-callout"`). Judge only after ≥ 7 days and say
when sample sizes are too small (this channel's videos get ~0.1–2k views — treat differences < 30% as noise).

## Honest limits
- No official YouTube Data API key: trends come from scraping public search pages (can break if YouTube changes its HTML; the script fails loudly). Upload ages are rounded by YouTube, so velocity is an estimate.
- Comments and per-second retention of *other* channels' videos are not available; analyses of them are labelled creative assessments.
- Retention curves exist only for our own channel (vidIQ `report: audience_retention`, 5 credits each).
- A score is assessed potential, not a prediction of views.
- Watch pages are behind a bot check from cloud IPs and the trending page is gone: exact upload dates, likes and comments come only from vidIQ (credits) or a Data API key — otherwise they are reported as *missing*.
- Scheduled runner sessions have no vidIQ/Buffer connectors; they run on YouTube pages alone and say so in the report.
