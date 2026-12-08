#!/usr/bin/env python3
"""Weekly intelligence draft from the last 7 days of saved research. The orchestrator adds judgement on top.

python3 weekly.py [YYYY-MM-DD]   -> research/weekly/<date>.md + .json (seed suggestions for next week)
Uses: research/<day>/trends.json, scan.jsonl, searches.jsonl, competitors.jsonl; research/rejections.jsonl,
opportunities.jsonl, runs.jsonl, ledger.jsonl. Says plainly when there is too little data to show a change.
"""
import sys, json, datetime, importlib.util, re
from pathlib import Path

R = Path('research')
HERE = Path(__file__).resolve().parent
def mod(n):
    s = importlib.util.spec_from_file_location(n, HERE / f'{n}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def jl(p): return [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []

def build(end):
    days = [end - datetime.timedelta(days=i) for i in range(6, -1, -1)]
    dirs = [R / d.isoformat() for d in days if (R / d.isoformat() / 'trends.json').exists()]
    scans = {d.name: json.loads((d / 'trends.json').read_text()) for d in dirs}
    # trend movement per query: first vs last scan of the week
    moves = {}
    for day, rep in scans.items():
        for t in rep['topics']: moves.setdefault(t['query'], []).append((day, t['score'], t['stage']))
    rising, cooling, saturated = [], [], []
    for q, pts in moves.items():
        (d0, s0, g0), (d1, s1, g1) = pts[0], pts[-1]
        if g1 == 'Saturated': saturated.append(q)
        if len(pts) > 1 and (s1 - s0 >= 5 or (g1 in ('Emerging', 'Growing') and g0 not in ('Emerging', 'Growing'))): rising.append(f'{q} {s0}→{s1} ({g0}→{g1})')
        if len(pts) > 1 and s1 - s0 <= -5: cooling.append(f'{q} {s0}→{s1} ({g0}→{g1})')
    latest = scans[max(scans)]['topics'] if scans else []
    fastest = sorted({v['id']: v for rep in scans.values() for t in rep['topics'] for v in t.get('fastest_recent', [])}.values(),
                     key=lambda v: -v.get('velocity_est', 0))[:10]
    rows = []
    for d in dirs:
        for f in ('scan.jsonl', 'searches.jsonl'): rows += jl(d / f)
    m = mod('market').analyse([v for v in {r['id']: r for r in rows if r.get('id') and isinstance(r.get('views'), int) and r.get('age_days') is not None}.values()])
    comps = [c for d in dirs for c in jl(d / 'competitors.jsonl') if c.get('similarity') == 'direct']
    since = days[0].isoformat()
    rejections = [r for r in jl(R / 'rejections.jsonl') if r.get('date', '')[:10] >= since]
    opps = [o for o in jl(R / 'opportunities.jsonl') if o.get('date', '') >= since]
    runs = [r for r in jl(R / 'runs.jsonl') if r.get('at', '')[:10] >= since]
    revisit = mod('opportunities').revisit(dirs[-1]) if dirs else []
    seeds = json.loads((R / 'seeds.json').read_text())['queries'] if (R / 'seeds.json').exists() else []
    drop = [t['query'] for t in latest if t['stage'] in ('Saturated', 'Low demand') and t['query'] in seeds]
    add = []
    for fmt in m.values():
        add += [p['word'] for p in fmt['title_patterns'] if p['word'] not in ' '.join(seeds)]
    data = dict(week_ending=end.isoformat(), scans=len(scans), rising=rising, cooling=cooling, saturated=saturated,
                top_opportunities=[f'{t["query"]} {t["score"]} {t["stage"]}' for t in latest[:5]],
                fastest=[dict(id=v['id'], title=v.get('title'), velocity=v.get('velocity_est')) for v in fastest],
                formats={k: dict(classification=v['classification'], recent_breakouts=v['recent_breakouts'],
                                 outlier_titles=[o['title'] for o in v['outliers'][:5]], patterns=v['title_patterns'][:5]) for k, v in m.items()},
                new_direct_competitors=[f'{c["title"]} ({c["url"]}, {c.get("upload_date_est")})' for c in comps],
                lessons=[l for r in rejections for l in r.get('lessons', [])], new_opportunities=[f'{o["id"]} {o["title"]}' for o in opps],
                revisit=revisit, runs=dict(total=len([r for r in runs if r.get('event') == 'finish']),
                                           failed=len([r for r in runs if r.get('status') == 'failed'])),
                seed_suggestions=dict(drop=drop, add_terms=sorted(set(add))[:10]))
    enough = len(scans) >= 2
    L = [f'# Weekly intelligence — week ending {end}', '',
         f'Scans this week: {len(scans)}.' + ('' if enough else ' **Only one scan — week-over-week change cannot be measured yet; rising/cooling lists are empty for that reason, not because nothing moved.**'), '',
         '## Strongest emerging trends', *(f'- {x}' for x in rising or ['(none measured)']),
         '## Most promising opportunities (latest scan)', *(f'- {x}' for x in data['top_opportunities']),
         '## Competitor developments (new direct competitors logged)', *(f'- {x}' for x in data['new_direct_competitors'] or ['(none logged)']),
         '## Successful formats & best-performing hooks (outliers vs baseline; hooks inferred from titles only)',
         *(f'- {k}: {v["classification"]}, breakouts {v["recent_breakouts"]}; e.g. ' + ' | '.join(t[:50] for t in v['outlier_titles'][:3]) for k, v in data['formats'].items()),
         '## Becoming oversaturated', *(f'- {x}' for x in saturated + cooling or ['(none measured)']),
         '## Lessons from rejected concepts', *(f'- {x}' for x in data['lessons'] or ['(none)']),
         '## Changes in audience interest', '- ' + ('rising: ' + ', '.join(rising) if rising else 'not measurable yet' if not enough else 'no significant movement'),
         '## Ideas to revisit (stored opportunities whose topic is live now)', *(f'- {x["id"]} {x["title"]} → {", ".join(x["now_live"])}' for x in revisit or [dict(id='', title='(none)', now_live=[])]),
         '## Recommended creative directions', '- (orchestrator: write 3 directions from the sections above, with reasons)',
         '## Next week\'s research', f'- drop from seeds: {drop or "nothing"}', f'- candidate terms from outlier titles: {data["seed_suggestions"]["add_terms"] or "none"}',
         f'## Pipeline health', f'- runs finished: {data["runs"]["total"]}, failed: {data["runs"]["failed"]}']
    out = R / 'weekly'; out.mkdir(parents=True, exist_ok=True)
    (out / f'{end}.md').write_text('\n'.join(L) + '\n'); (out / f'{end}.json').write_text(json.dumps(data, indent=1, ensure_ascii=False))
    return data

if __name__ == '__main__':
    end = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.date.today()
    d = build(end); print(f'research/weekly/{end}.md written ({d["scans"]} scans)')
