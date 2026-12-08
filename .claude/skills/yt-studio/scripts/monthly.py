#!/usr/bin/env python3
"""Monthly performance review: research/monthly/<YYYY-MM>.md + .json. Run on the last day of the month (or any day, for
the month so far). Counts are computed from the run log and research files; recommendations are drafted from them and
must be reviewed by the run before acting (they are rules of thumb, labelled inferred).

python3 monthly.py [YYYY-MM]
"""
import sys, json, datetime, statistics, collections, importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = Path('research')
def mod(n):
    s = importlib.util.spec_from_file_location(n, HERE / f'{n}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def jl(p): return [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []

def build(month):
    days = sorted(p for p in R.glob(f'{month}-*') if p.is_dir())
    runs = [r for r in jl(R / 'runs.jsonl') if r['at'][:7] == month]
    fins = [r for r in runs if r['event'] == 'finish' and r['kind'] == 'daily']
    concept = mod('concept'); angles = []
    for d in days:
        for f in d.glob('concepts*.json'):
            angles += [concept.judge(a) for a in json.load(open(f)).get('angles', []) if a.get('scores')]
    ledger = [l for l in jl(R / 'ledger.jsonl') if str(l.get('date', ''))[:7] == month]
    scores = [l['score'] for l in ledger if isinstance(l.get('score'), (int, float))]
    rejs = [r for r in jl(R / 'rejections.jsonl') if str(r.get('date', ''))[:7] == month]
    reasons = collections.Counter(x for a in angles for x in a.get('failure_reasons') or [])
    diag = collections.Counter(c for r in rejs for c in (r.get('diagnosis') or {}).keys()) if rejs and isinstance(rejs[0].get('diagnosis'), dict) else collections.Counter()
    src = collections.defaultdict(collections.Counter)
    for d in days:
        if (d / 'sources.json').exists():
            for k, v in json.load(open(d / 'sources.json'))['sources'].items(): src[k]['ok' if v == 'ok' else 'down'] += 1
    agents = [r for r in runs if r['event'] == 'agent']
    budgets = []
    for d in days:
        if (d / 'review.json').exists():
            try: b = mod('score').verdict(json.load(open(d / 'review.json'))).get('budget') or {}
            except Exception: b = {}
            if b.get('hours'): budgets.append(b['hours'])
    opps = collections.Counter(o.get('topic') for o in jl(R / 'opportunities.jsonl') if str(o.get('date', ''))[:7] == month and o['type'] != 'rejected_concept')
    perf = sorted(R.glob(f'performance/{month}-*.json'))
    out = dict(month=month, research_runs=len(fins), run_status=dict(collections.Counter(f['status'] for f in fins)),
               concepts_investigated=len(angles), verdicts=dict(collections.Counter(a['verdict'] for a in angles)),
               scripts_reviewed=len(scores), scripts_approved=sum(1 for l in ledger if l.get('approved')),
               avg_score=round(statistics.mean(scores), 1) if scores else None,
               promising_niches=opps.most_common(5), rejection_reasons=reasons.most_common(6), rejection_diagnoses=diag.most_common(6),
               source_reliability={k: dict(v) for k, v in src.items()},
               agent_calls=len(agents), agent_tokens=sum(a.get('tokens') or 0 for a in agents),
               production_hours=dict(n=len(budgets), median=statistics.median(budgets) if budgets else None),
               performance_files=[str(p) for p in perf])
    rec = []
    if fins and out['run_status'].get('failed', 0) + out['run_status'].get('partial', 0) > len(fins) / 4: rec.append('Over 25% of runs failed or were partial: fix the top error in runs.jsonl before adding features.')
    if reasons: rec.append(f'Most common concept weakness: {reasons.most_common(1)[0][0]} — brief the creative agents on it.')
    for k, v in src.items():
        if v['down'] > v['ok']: rec.append(f'Source {k} was down on most days: drop it from the plan or fix access.')
    if angles and not out['scripts_approved']: rec.append('No approved script this month: check whether rejections cluster on one niche (switch niche) or one gate (raise craft there).')
    if not perf: rec.append('No performance data: run vidiq_channel_analytics top_videos weekly when credits allow, to compare predictions with real views.')
    out['recommendations_inferred'] = rec
    (R / 'monthly').mkdir(exist_ok=True)
    (R / 'monthly' / f'{month}.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
    md = [f'# Monthly performance review — {month}', ''] + [f'- **{k}**: {v}' for k, v in out.items() if k not in ('month', 'recommendations_inferred')]
    md += ['', '## Recommendations (inferred from the counts above)'] + [f'- {r}' for r in rec or ['none — not enough data yet']]
    (R / 'monthly' / f'{month}.md').write_text('\n'.join(md) + '\n')
    return out

if __name__ == '__main__':
    print(json.dumps(build(sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()[:7]), indent=1, ensure_ascii=False))
