#!/usr/bin/env python3
"""Daily trend scan: scrape YouTube search for each seed query, estimate view velocity, score + classify each topic.

Usage: python3 trends.py seeds.json [--out research/YYYY-MM-DD]
seeds.json: {"niche": "...", "queries": ["phrase people type", ...]}
Writes trends.json (all data, timestamped) and trends.md (ranked table). Exit 2 if every query failed.

Data honesty: views + upload age are read from YouTube's own search page (verified, but age is rounded by
YouTube, e.g. "1 year ago"). Velocity, opportunity score and stage are ESTIMATES derived from those numbers.
"""
import sys, os, json, math, statistics, datetime, importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('yt_search', HERE.parents[1] / 'yt-viral-tags/scripts/yt_search.py')
yt = importlib.util.module_from_spec(spec); spec.loader.exec_module(yt)

def velocity(v):  # estimated views/day since upload; age floor avoids divide-by-~0 on brand-new uploads
    return v['views'] / max(v['age_days'] or 0, 0.5) if v.get('age_days') is not None else None

def clamp(x, a, b): return max(a, min(b, x))
def scale(x, lo, hi, pts):  # log-scale x between lo..hi onto 0..pts
    return 0 if x <= 0 else round(clamp((math.log10(x) - math.log10(lo)) / (math.log10(hi) - math.log10(lo)), 0, 1) * pts, 1)

def score_topic(vids):
    """vids: list of dicts with views, age_days. Returns metrics, 0-100 opportunity score, stage."""
    dated = [v for v in vids if v.get('age_days') is not None]
    top = sorted(vids, key=lambda v: -v['views'])[:10]
    demand_views = statistics.median([v['views'] for v in top]) if top else 0
    recent = [v for v in dated if v['age_days'] <= 30]
    vel = [velocity(v) for v in dated]
    med_vel = statistics.median(vel) if vel else 0
    best_recent = max(recent, key=velocity, default=None)
    top_recent_vel = velocity(best_recent) if best_recent else 0
    # breakout = best recent video vs the OTHER recent videos (old videos always have low velocity, so comparing
    # against all-time results made every topic look like a breakout)
    peers = sorted(velocity(v) for v in recent if v is not best_recent)
    leaders = peers[-4:]   # the next 4 fastest recent videos; tiny fresh uploads would make any leader look like a breakout
    norm = statistics.median(leaders) if len(leaders) >= 3 else 0
    breakout = top_recent_vel / norm if norm > 0 else 0
    big_recent = sum(1 for v in recent if v['views'] >= 100_000)
    top20 = sorted(dated, key=lambda v: -v['views'])[:20]
    fresh_share = sum(1 for v in top20 if v['age_days'] <= 90) / len(top20) if top20 else 0
    pts = {
        'demand': scale(demand_views, 1e4, 1e7, 30),                    # how many people watch this topic at all
        'momentum': scale(top_recent_vel, 1e3, 1e6, 30),                # fastest video uploaded in the last 30 days
        'freshness': round(fresh_share * 20, 1),                        # top results still being replaced = not locked up
        'breakout': round(clamp(20 * math.log2(breakout) / 3, 0, 20), 1) if breakout > 1 else 0,  # 8x the next leaders = 20
    }
    total = round(sum(pts.values()), 1)
    if pts['momentum'] < 10 and pts['demand'] >= 18 and fresh_share < 0.2: stage = 'Saturated'
    elif pts['momentum'] < 10 and pts['demand'] >= 18: stage = 'Evergreen'
    elif pts['momentum'] >= 15 and big_recent <= 3 and pts['breakout'] >= 15: stage = 'Emerging'   # few recent hits, one far above norm
    elif pts['momentum'] >= 10 and big_recent <= 10: stage = 'Growing'
    elif pts['momentum'] >= 10: stage = 'Trending'
    elif pts['demand'] >= 10: stage = 'Evergreen'
    else: stage = 'Low demand'
    return dict(score=total, stage=stage, points=pts, demand_median_views=int(demand_views), median_velocity=round(med_vel),
                recent_count=len(recent), big_recent=big_recent, fresh_share=round(fresh_share, 2),
                best_recent=dict(best_recent, velocity_est=round(top_recent_vel)) if best_recent else None)

def run(seeds, out):
    stamp = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
    topics, errors, raw = [], [], []
    for q in seeds['queries']:
        vids = []
        for since in (None, 'month'):   # all-time = demand; last month = momentum
            try: vids += yt.search(q, since)
            except Exception as e: errors.append(f'{q} [{since or "all"}]: {e}')
        uniq = {v['id']: v for v in vids if v['id']}
        raw += [dict(v, query=q) for v in uniq.values()]
        if not uniq: continue
        m = score_topic(list(uniq.values()))
        fast = sorted((v for v in uniq.values() if v.get('age_days') is not None and v['age_days'] <= 30), key=lambda v: -velocity(v))[:5]
        topics.append(dict(query=q, **m, fastest_recent=[dict(v, velocity_est=round(velocity(v))) for v in fast]))
    topics.sort(key=lambda t: -t['score'])
    rep = dict(niche=seeds.get('niche', ''), fetched_at=stamp, source='youtube.com search pages (scraped)',
               verified=['views', 'upload age (rounded by YouTube)'], estimated=['velocity', 'score', 'stage'],
               errors=errors, topics=topics)
    out.mkdir(parents=True, exist_ok=True)
    (out / 'trends.json').write_text(json.dumps(rep, indent=1, ensure_ascii=False))
    (out / 'scan.jsonl').write_text(''.join(json.dumps(v, ensure_ascii=False) + '\n' for v in raw))   # raw rows for market.py
    lines = [f'# Trend scan — {rep["niche"]} — {stamp}', '', 'Views/age verified from YouTube; velocity, score and stage are estimates.', '',
             '| # | Query | Score | Stage | Demand (median views) | Fastest recent video (est. views/day) |', '|---|---|---|---|---|---|']
    for i, t in enumerate(topics, 1):
        b = t['best_recent']
        lines.append(f'| {i} | {t["query"]} | {t["score"]} | {t["stage"]} | {t["demand_median_views"]:,} | '
                     + (f'[{b["title"][:50]}](https://youtu.be/{b["id"]}) {b["velocity_est"]:,}/day' if b else '—') + ' |')
    if errors: lines += ['', '## Errors (data missing for these, not estimated)'] + [f'- {e}' for e in errors]
    (out / 'trends.md').write_text('\n'.join(lines) + '\n')
    return rep

if __name__ == '__main__':
    seeds = json.load(open(sys.argv[1]))
    out = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else Path('research') / datetime.date.today().isoformat()
    rep = run(seeds, out)
    print(f'{len(rep["topics"])} topics scored, {len(rep["errors"])} fetch errors -> {out}/trends.md')
    sys.exit(2 if not rep['topics'] else 0)
