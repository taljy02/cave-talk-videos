---
name: yt-studio
description: Daily YouTube viral-intelligence and script-production pipeline for The Cave Talk - scan trends with view-velocity scoring, study competitors and channel analytics, write original hook-first scripts with scene-by-scene camera/sound/edit direction, validate concepts before writing (3 angles, independent judge), stress-test hooks, machine-check continuity/reveal/pacing/evidence, run an 11-agent critical review board twice, and approve only scripts scoring 85+/100 that pass every critical check; learns from a rejection database. Use for "daily research", "find what's trending and write me a script", "make a viral video plan", "production package", or when the daily scheduled run fires.
---

# YT Studio — research → script → review → approve

Quality over quantity: **if nothing reaches 85/100, deliver no script** and say why.
Never fabricate data, sources, quotes, stats or reviews. Label every number *verified* (read from a source) or *estimate*.

Files (all paths relative to the repo root):
- `scripts/trends.py` trend scan + velocity + opportunity score/stage · `scripts/score.py` approval gate · `scripts/ledger.py` history, duplicate check, rejection database, lessons
- `scripts/concept.py` concept gate · `scripts/beatcheck.py` hook size / continuity / reveal / pacing · `scripts/evidence.py` traceable IDs + no unsupported uniqueness claims
- `references/gates.md` **the quality gates — read before every run**
- `references/craft.md` hooks/retention/psychology/script rules · `references/production.md` scene-direction standard + feasibility of our real tools
- `references/brand.md` style guide · `references/reviewers.md` the 11-agent board · `references/package-template.md` the 27-section deliverable
- Data: `research/seeds.json` (niche queries — edit to change focus) · `research/YYYY-MM-DD/` daily output · `research/ledger.jsonl` · `research/rejections.jsonl` · `research/performance/`

S = `.claude/skills/yt-studio/scripts`

## Daily workflow

0. **Lessons** — `python3 $S/ledger.py lessons`; read them and gates.md. Don't repeat a listed mistake.
1. **Trend scan** — `python3 $S/trends.py research/seeds.json` → `research/<today>/trends.md`. Exit 2 = YouTube unreachable: stop, report it, deliver nothing. Partial errors are listed in the file; mention them.
   Add 3–5 fresh seed queries from what the scan surfaced (rising phrases in fastest-video titles) and re-run them if they look promising.
2. **Shortlist 3 topics**: stage Emerging/Growing first, then Trending; skip Saturated unless there's a genuinely new angle. `python3 $S/ledger.py check "<topic>"` — skip duplicates of recent scripts.
   Ad-hoc searches: always log them — `python3 .claude/skills/yt-viral-tags/scripts/yt_search.py "<q>" | tee -a research/<today>/searches.jsonl` — and cite only IDs that are in trends.json, searches.jsonl or competitors.jsonl.
3. **Verify with vidIQ** (check `vidiq_balance` first; each call ≤ 50 IDs = 5 credits): one `vidiq_get_videos_by_ids` on the shortlist's fastest videos → real tags, descriptions, `outlierScore`, `vph`. No credits → say so and continue on scraped data, marked unverified.
4. **Learn from our own channel** — `vidiq_user_channels` (free) then, at most weekly, `vidiq_channel_analytics` `report: top_videos` → save to `research/performance/<date>.json`. Compare with earlier predictions in the ledger.
5. **Concept gate** (gates.md §1, §7) — for the best topic: logged competitor searches → `competitors.jsonl`; ≥ 3 angles → `concepts.json`; one independent judge agent scores them; `python3 $S/concept.py`. Exit 1 → at most one concept iteration (gates.md §1), then next topic. All 3 topics fail → deliver no script today, log why.
6. **Hook stress test** (§2) — 3 openings, 6 questions each, keep the best.
7. **Reveal timeline** (§5) if there's a twist, then the **script** (craft.md) + **beat sheet** (§3); `python3 $S/beatcheck.py` must exit 0.
8. **Production** — scene blocks per production.md + the **estimate** (§8) with a simpler alternative.
9. **Packaging** — 3 titles, 3 cover concepts that pair with them (brand.md); a chosen cover must be a real frame or a built image.
10. **Fact & evidence log** — every factual claim → source fetched today, or cut it. `python3 $S/evidence.py <package> research/<today>` must exit 0.
11. **Simulation** (§9) — beat-by-beat viewer simulation; storyboard stills for key scenes when time allows. Fix what it finds.
12. **Review round 1** — spawn the 11 reviewers from reviewers.md in parallel (one message, one Agent call each). Save to `research/<today>/review-r1.json`. Failed agent → retry once → else run that pass yourself labelled `independent: false`.
13. **Diagnose & revise** — tag every blocker/major A–H. Any A (weak concept) → stop, log the rejection, go back to step 5 with a new angle (once per run). Otherwise fix every blocker and major; log disagreements and how you resolved them; re-run beatcheck + evidence.
14. **Review round 2** — same 11 roles, fresh agents, on the revised draft + round-1 issue list → `review-r2.json`.
15. **Gate** — merge round-2 into `research/<today>/review.json` (scores by owner role, disqualifiers = union, veto + checks = QC Director, plus paths to concepts.json, beats, package, research dir, and the estimate); run `python3 $S/score.py research/<today>/review.json`. Exit 1 = rejected. Do not adjust scores to make it pass; at most ONE more revise+review loop, then reject.
16. **Package** — fill `references/package-template.md` → `research/<today>/<slug>.md` (approved or rejected).
17. **Log** — approved: `ledger.py add` with a prediction. Rejected: `ledger.py add` AND `ledger.py reject` with diagnosis, reusable parts and lessons (§11).
18. **Commit & push** the `research/` folder (it is the system's memory; the container is wiped).
19. **Report** to the user in ≤ 10 lines: top 3 opportunities, the concept decision, the final decision + score, link to the package, data gaps.

## Experiments (when a video is approved)
Change one variable at a time vs the channel's last comparable video (hook type, length, title style, cover). Record the
variable in the ledger entry (`"experiment": "hook=cold-open vs relatable-callout"`). Judge only after ≥ 7 days and say
when sample sizes are too small (this channel's videos get ~0.1–2k views — treat differences < 30% as noise).

## Honest limits
- No official YouTube Data API key: trends come from scraping public search pages (can break if YouTube changes its HTML; the script fails loudly). Upload ages are rounded by YouTube, so velocity is an estimate.
- Comments and per-second retention of *other* channels' videos are not available; analyses of them are labelled creative assessments.
- Retention curves exist only for our own channel (vidIQ `report: audience_retention`, 5 credits each).
- A score is assessed potential, not a prediction of views.
