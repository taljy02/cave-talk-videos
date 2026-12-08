#!/usr/bin/env python3
"""Niche / market analysis over a meaningful sample - before anyone calls a niche weak or an angle unexplored.

python3 market.py research/<day> "rent" "landlord" ...   -> JSON; rows whose query or title contains any keyword,
                                                           from scan.jsonl (trends.py) + searches.jsonl (logged searches)
Per format (Shorts vs long-form, never mixed): sample size, age spread, views, velocity, channel-relative outliers,
title patterns shared by outliers, and a classification:
  insufficient_evidence  sample too small to judge - do NOT call the niche weak
  weak_niche             little demand at any age
  oversaturated_format   lots of fresh supply, almost nothing breaking out, although demand existed
  emerging_opportunity   recent uploads breaking out while fresh supply is still thin
  competitive_healthy    demand + some fresh breakouts: success depends on concept and execution
Metrics this cannot see (likes, comments, subscriber counts, production quality) are listed under "not_measured".
"""
import sys, json, re, statistics as st
from pathlib import Path

MIN_N, MIN_Q = 40, 3
RECENT = 90
HIT = {'short': 10_000, 'long': 2_000}          # views/day that counts as a breakout
OUTLIER = 5                                     # x the format's median velocity
STOP = set('the a an of to in and is on for with my your you i me vs it this that be like how why what when was were have has had did does are not but all from out new shorts short fyp viral'.split())

def velocity(v): return v['views'] / max(v['age_days'], 0.5)

def load(day):
    rows = {}
    for f in ('scan.jsonl', 'searches.jsonl'):
        p = Path(day) / f
        if p.exists():
            for line in p.read_text().splitlines():
                if line.strip():
                    v = json.loads(line)
                    if v.get('id') and isinstance(v.get('views'), int) and v.get('age_days') is not None: rows.setdefault(v['id'], v)
    return list(rows.values())

def analyse(rows):
    out = {}
    for fmt in ('short', 'long'):
        vs = [v for v in rows if bool(v.get('short')) == (fmt == 'short')]
        if not vs: continue
        queries = {v.get('query') for v in vs}
        recent = [v for v in vs if v['age_days'] <= RECENT]
        older = [v for v in vs if v['age_days'] > RECENT]
        vel = sorted(velocity(v) for v in vs)
        med_vel = st.median(vel)
        p75 = vel[int(0.75 * (len(vel) - 1))]   # baseline = a solid video in this sample, not the long tail of tiny uploads
        hits = [v for v in recent if velocity(v) >= HIT[fmt]]
        # channel-relative outliers where the sample holds >= 2 videos of that channel; otherwise vs the format median
        by_ch = {}
        for v in vs:
            if v.get('channel'): by_ch.setdefault(v['channel'], []).append(velocity(v))
        outl = []
        for v in vs:
            others = [x for x in by_ch.get(v.get('channel'), []) if x != velocity(v)]
            base, kind = (st.median(others), 'own channel') if others else (p75, 'format p75')
            r = velocity(v) / max(base, 1)
            if r >= OUTLIER: outl.append(dict(id=v['id'], title=v.get('title'), views=v['views'], age_days=v['age_days'],
                                                velocity=round(velocity(v)), x_baseline=round(r, 1), baseline=kind))
        outl.sort(key=lambda o: -o['x_baseline'])
        # words over-represented in outlier titles = a pattern across several successes, not one lucky video
        tok = lambda t: {w for w in re.findall(r"[a-z0-9$']+", (t or '').lower()) if w not in STOP and len(w) > 2}
        ow = [tok(o['title']) for o in outl]
        rest = [tok(v.get('title')) for v in vs if v['id'] not in {o['id'] for o in outl}]
        patterns = []
        for w in set().union(*ow) if ow else []:
            k = sum(w in t for t in ow)
            if k >= max(2, len(ow) // 5):
                base_rate = (sum(w in t for t in rest) + 1) / (len(rest) + 2)
                patterns.append(dict(word=w, in_outliers=f'{k}/{len(ow)}', lift=round((k / len(ow)) / base_rate, 1)))
        patterns = sorted((p for p in patterns if p['lift'] >= 1.5), key=lambda p: -p['lift'])
        recent_share = len(recent) / len(vs)
        hit_rate = len(hits) / len(recent) if recent else 0
        all_med = st.median(v['views'] for v in vs)
        demand = max(all_med, st.median(v['views'] for v in older) if older else 0)   # a flood of tiny new uploads must not hide old demand
        if len(vs) < MIN_N or len(queries) < MIN_Q: cls = 'insufficient_evidence'
        elif not hits and demand < 50_000 and (not recent or st.median(velocity(v) for v in recent) < 200): cls = 'weak_niche'
        elif recent_share >= 0.5 and hit_rate < 0.05 and demand >= 100_000: cls = 'oversaturated_format'
        elif hit_rate >= 0.15 or (hit_rate >= 0.1 and recent_share < 0.5): cls = 'emerging_opportunity'
        else: cls = 'competitive_healthy'
        out[fmt] = dict(n=len(vs), queries=len(queries), channels_known=len(by_ch),
                        age_spread={'<=30d': sum(v['age_days'] <= 30 for v in vs), '31-90d': sum(30 < v['age_days'] <= 90 for v in vs),
                                    '91-365d': sum(90 < v['age_days'] <= 365 for v in vs), '>1y': sum(v['age_days'] > 365 for v in vs)},
                        median_views=int(all_med), median_velocity=round(med_vel),
                        recent_median_velocity=round(st.median(velocity(v) for v in recent)) if recent else None,
                        older_median_views=int(st.median(v['views'] for v in older)) if older else None,
                        recent_share=round(recent_share, 2), recent_breakouts=f'{len(hits)}/{len(recent)} >= {HIT[fmt]:,}/day',
                        classification=cls, outliers=outl[:10], title_patterns=patterns[:8])
    return out

def report(day, keywords):
    kw = [k.lower() for k in keywords]
    pat = re.compile(r'\b(' + '|'.join(map(re.escape, kw)) + r')\b')
    rows = [v for v in load(day) if pat.search((v.get('query', '') + ' ' + (v.get('title') or '')).lower())]
    return dict(keywords=keywords, sample=len(rows), formats=analyse(rows),
                not_measured=['likes/comments (vidIQ get_videos_by_ids)', 'subscriber counts / channel size (vidIQ)',
                              'production quality (agent judgement, label it)', 'other platforms (vidIQ TikTok/Instagram tools; separate audiences)'],
                reading=('Only a weak_niche with >= 40 videos from >= 3 queries justifies dropping a niche. In a '
                         'competitive_healthy or emerging niche, a failed idea is a concept or execution problem.'))

if __name__ == '__main__':
    print(json.dumps(report(sys.argv[1], sys.argv[2:]), indent=1, ensure_ascii=False))
