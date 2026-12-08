---
name: yt-studio
description: Daily YouTube viral-intelligence and script-production pipeline for The Cave Talk - scan trends with view-velocity scoring, study competitors and channel analytics, write original hook-first scripts with scene-by-scene camera/sound/edit direction, run a 10-agent critical review board twice, and approve only scripts scoring 85+/100. Use for "daily research", "find what's trending and write me a script", "make a viral video plan", "production package", or when the daily scheduled run fires.
---

# YT Studio — research → script → review → approve

Quality over quantity: **if nothing reaches 85/100, deliver no script** and say why.
Never fabricate data, sources, quotes, stats or reviews. Label every number *verified* (read from a source) or *estimate*.

Files (all paths relative to the repo root):
- `scripts/trends.py` trend scan + velocity + opportunity score/stage · `scripts/score.py` approval gate · `scripts/ledger.py` history + duplicate check
- `references/craft.md` hooks/retention/psychology/script rules · `references/production.md` scene-direction standard + feasibility of our real tools
- `references/brand.md` style guide · `references/reviewers.md` the 10-agent board · `references/package-template.md` the 27-section deliverable
- Data: `research/seeds.json` (niche queries — edit to change focus) · `research/YYYY-MM-DD/` daily output · `research/ledger.jsonl` · `research/performance/`

S = `.claude/skills/yt-studio/scripts`

## Daily workflow

1. **Trend scan** — `python3 $S/trends.py research/seeds.json` → `research/<today>/trends.md`. Exit 2 = YouTube unreachable: stop, report it, deliver nothing. Partial errors are listed in the file; mention them.
   Add 3–5 fresh seed queries from what the scan surfaced (rising phrases in fastest-video titles) and re-run them if they look promising.
2. **Shortlist 3 topics**: stage Emerging/Growing first, then Trending; skip Saturated unless there's a genuinely new angle. `python3 $S/ledger.py check "<topic>"` — skip duplicates of recent scripts.
   Ad-hoc searches: always log them — `python3 .claude/skills/yt-viral-tags/scripts/yt_search.py "<q>" | tee -a research/<today>/searches.jsonl` — and cite only IDs that are in trends.json or searches.jsonl.
3. **Verify with vidIQ** (check `vidiq_balance` first; each call ≤ 50 IDs = 5 credits): one `vidiq_get_videos_by_ids` on the shortlist's fastest videos → real tags, descriptions, `outlierScore` (vs its own channel = small-creator breakout signal), `vph`. No credits → say so and continue on scraped data, marked unverified.
4. **Learn from our own channel** — `vidiq_user_channels` (free) then, at most weekly, `vidiq_channel_analytics` `report: top_videos` with averageViewPercentage, engagedViews, likes, shares, subscribersGained → save to `research/performance/<date>.json`. Compare with earlier predictions in the ledger; note what correlates (not causes) with high view %.
5. **Pick 1 topic** and write the angle in one sentence: who, what situation, what twist. If the angle isn't original vs the top 10 results, go to the next topic.
6. **Hooks** — 3 hooks, different mechanisms (craft.md). Pick one with reasons.
7. **Script** — craft.md rules; Shorts 15–40 s unless the data says otherwise. Time-coded.
8. **Production** — scene blocks per production.md; check every scene against the real toolset; mark easy/medium/hard.
9. **Packaging** — 3 titles, 3 cover concepts that pair with them (brand.md).
10. **Fact log** — every factual claim → source URL fetched today, or cut it.
11. **Review round 1** — spawn the 10 reviewers from reviewers.md in parallel (one message, one Agent call each). Save their JSON to `research/<today>/review-r1.json`. Failed agent → retry once → else run that pass yourself labelled `independent: false`.
12. **Revise** — fix every blocker and major; log disagreements and how you resolved them.
13. **Review round 2** — same 10 roles, fresh agents, on the revised draft + round-1 issue list → `review-r2.json`.
14. **Gate** — merge round-2 scores (owner role per criterion, disqualifiers = union, veto = QC Director) into `research/<today>/review.json`; run `python3 $S/score.py research/<today>/review.json`. Exit 1 = rejected. Do not adjust scores to make it pass; at most ONE more revise+review loop, then reject.
15. **Package** — fill `references/package-template.md` → `research/<today>/<slug>.md` (approved or rejected — rejected ones are kept for learning).
16. **Log** — `python3 $S/ledger.py add '{"topic":..,"title":..,"score":..,"approved":..,"path":..,"predicted":"<expected views/view% range>"}'`
17. **Commit & push** the `research/` folder (it is the system's memory; the container is wiped).
18. **Report** to the user in ≤ 10 lines: top 3 opportunities, the decision, score, link to the package, any data gaps.

## Experiments (when a video is approved)
Change one variable at a time vs the channel's last comparable video (hook type, length, title style, cover). Record the
variable in the ledger entry (`"experiment": "hook=cold-open vs relatable-callout"`). Judge only after ≥ 7 days and say
when sample sizes are too small (this channel's videos get ~0.1–2k views — treat differences < 30% as noise).

## Honest limits
- No official YouTube Data API key: trends come from scraping public search pages (can break if YouTube changes its HTML; the script fails loudly). Upload ages are rounded by YouTube, so velocity is an estimate.
- Comments and per-second retention of *other* channels' videos are not available; analyses of them are labelled creative assessments.
- Retention curves exist only for our own channel (vidIQ `report: audience_retention`, 5 credits each).
- A score is assessed potential, not a prediction of views.
