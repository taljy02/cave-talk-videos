#!/usr/bin/env python3
"""Daily research report: research/<day>/report.md, built from the day's files (counts are computed, not typed).

python3 report.py [day]   -> exit 1 if a required input is missing (notes.md, sources.json, any research rows)

The run writes research/<day>/notes.md with the judgement sections (## Emerging trends, ## Strongest opportunities,
## Competitor findings, ## Why no script / ## Script decision, ## Limitations). Everything else comes from:
searches.jsonl / scan.jsonl / trends.json (videos analysed), sources.json, competitors.jsonl, concepts*.json +
concept.py, review.json + score.py, opportunities.jsonl, rejections.jsonl and runs.jsonl (agent usage).
A day with no approved script is a normal outcome: the report says why.
"""
import sys, json, datetime, importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
def mod(n):
    s = importlib.util.spec_from_file_location(n, HERE / f'{n}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def jl(p): return [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []
NOTE_SECTIONS = ('Emerging trends', 'Strongest opportunities', 'Competitor findings', 'Limitations')

def build(day):
    d, R, problems = Path('research') / day, Path('research'), []
    rows = jl(d / 'searches.jsonl') + jl(d / 'scan.jsonl')
    if (d / 'trends.json').exists():
        for t in json.load(open(d / 'trends.json'))['topics']: rows += t.get('fastest_recent', []) + ([t['best_recent']] if t.get('best_recent') else [])
    ids = {r['id'] for r in rows if r.get('id')}
    queries = {r['query'] for r in rows if r.get('query')}
    if not ids: problems.append('no research rows (searches.jsonl / scan.jsonl / trends.json)')
    src = json.load(open(d / 'sources.json'))['sources'] if (d / 'sources.json').exists() else {}
    if not src: problems.append('sources.json missing (run sources.py status)')
    notes = (d / 'notes.md').read_text() if (d / 'notes.md').exists() else ''
    if not notes: problems.append('notes.md missing (the run must write its findings)')
    problems += [f'notes.md lacks "## {s}"' for s in NOTE_SECTIONS if notes and f'## {s}' not in notes]

    concept, verdicts = mod('concept'), []
    for f in sorted(d.glob('concepts*.json')):
        doc = json.load(open(f))
        for a in doc.get('angles', []):
            if a.get('scores'): verdicts.append((f.name, concept.judge(a)))
    review = None
    if (d / 'review.json').exists():
        try: review = mod('score').verdict(json.load(open(d / 'review.json')))
        except Exception as e: problems.append(f'review.json unreadable: {e}')
    comps = jl(d / 'competitors.jsonl')
    opps = [o for o in jl(R / 'opportunities.jsonl') if o.get('date') == day]
    rejs = [r for r in jl(R / 'rejections.jsonl') if str(r.get('date', '')).startswith(day)]
    runs = [r for r in jl(R / 'runs.jsonl') if r['at'][:10] == day]
    agents = [r for r in runs if r['event'] == 'agent']
    steps = [r for r in runs if r['event'] == 'step']

    L = [f'# Daily research report — {day}', '',
         '## Research completed',
         *(f'- {r["name"]}: {r["status"]}' + (f' — {r["note"]}' if r.get('note') else '') for r in steps), '',
         f'**Videos analysed:** {len(ids)} unique (verified: views/age as YouTube displays them) from {len(queries)} queries; '
         f'{len(comps)} competitor records.', '',
         '## Sources used',
         *(f'- {k}: {v}' for k, v in src.items()), '']
    L += ['## Concepts', '| file | concept | approach | total /35 | verdict | failure reasons |', '|---|---|---|---|---|---|']
    L += [f'| {f} | {j["name"]} | {j.get("approach") or ""} | {j["total"]} | {j["verdict"]} | {", ".join(j.get("failure_reasons") or [])} |' for f, j in verdicts]
    if not verdicts: L.append('| — | no concepts scored today | | | | |')
    L += ['', '## Scripts']
    if review:
        L.append(f'- decision **{review["decision"]}**, total {review["total"]}/100, groups {json.dumps(review["groups"])}')
        if review.get('budget'): L.append(f'- production: chosen {review["budget"].get("chosen")} ≈ {review["budget"].get("hours")} h (budget {review["budget"].get("budget_h")} h)')
        L += [f'  - problem: {p}' for p in review.get('problems', [])]
    else: L.append('- no script reached review today (see notes below)')
    L += ['', '## Logged today',
          f'- opportunities added: {len(opps)} ' + '; '.join(f'{o["id"]} {o["title"]}' for o in opps),
          f'- rejections logged: {len(rejs)}', '',
          '## Agent usage',
          f'- {len(agents)} agent calls, {sum(a.get("tokens") or 0 for a in agents):,} tokens recorded '
          f'({sum(1 for a in agents if a.get("tokens") is None)} without a token count), '
          f'{sum(1 for a in agents if a["status"] != "ok")} failed/retried']
    by = {}
    for a in agents: by.setdefault(a['stage'], []).append(a)
    L += [f'  - {s}: {len(v)} calls, {sum(a.get("tokens") or 0 for a in v):,} tokens' for s, v in by.items()]
    L += ['', '---', '', notes or '_(notes.md missing)_']
    if problems: L += ['', '## Report problems', *(f'- {p}' for p in problems)]
    (d / 'report.md').write_text('\n'.join(L) + '\n')
    return problems

if __name__ == '__main__':
    day = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    p = build(day); print(f'research/{day}/report.md' + (' — PROBLEMS: ' + '; '.join(p) if p else ' — complete')); sys.exit(1 if p else 0)
