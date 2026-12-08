#!/usr/bin/env python3
"""Evidence gate for a package: every cited video ID must be in the day's logged research, competitor records must be
complete, and no uniqueness claim may be stated as fact.

python3 evidence.py research/<day>/<slug>.md research/<day>   -> {errors, warnings}; exit 1 if any error

Logged research = trends.json + searches.jsonl + competitors.jsonl in that folder.
competitors.jsonl rows: {"id","url","title","channel","upload_date_est","views","similarity":"direct|loose","difference"}
"""
import sys, json, re
from pathlib import Path

ID = re.compile(r'(?<![A-Za-z0-9_-])([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-]|\.(?:json|jsonl|md|png|mp4|py)\b)')   # not file names
# absolute claims about the competitive landscape; hedge instead ("appears to be an underexplored angle")
ABSOLUTE = re.compile(r"\b(no ?one (has|is|else)|nobody (has|is|else|makes|made)|nothing like (it|this)|first[- ]ever|never been done|"
                      r"(zero|0|no) (similar|competitor|competing|other|existing)\w*|(zero|0|no) [\w/-]+ (takes?|videos?|versions?)\b|unclaimed|untapped|one of a kind|"
                      r"(is|it's|totally|completely) unique|no fresh supply|(will|going to|guaranteed to|sure to) (definitely )?go viral|guaranteed (views|virality|success))\b", re.I)
HEDGE_MIN_ROWS, HEDGE_MIN_QUERIES = 30, 3   # 'underexplored' needs at least this much logged searching
COMP_FIELDS = ('id', 'url', 'title', 'upload_date_est', 'similarity', 'difference')
MIN_COMPETITORS = 3

def looks_like_id(t):
    # shortcut: an all-lowercase, digit-free ID is skipped (rare); words like "competitors", "ease-in-out", "fresh_share" are not IDs
    if re.fullmatch(r'[A-Za-z][a-z]*([-_][a-z]+)*', t): return False
    return bool(re.search(r'[0-9]', t) or re.search(r'[A-Z]', t[1:]) or re.search(r'[-_]', t))

def known_ids(day):
    ids, rows = set(), []
    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('id'), str): ids.add(o['id'])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    if (day / 'trends.json').exists(): walk(json.loads((day / 'trends.json').read_text()))
    for f in ('searches.jsonl', 'competitors.jsonl'):
        p = day / f
        if p.exists():
            for line in p.read_text().splitlines():
                if line.strip():
                    o = json.loads(line); walk(o)
                    if f == 'competitors.jsonl': rows.append(o)
    return ids, rows

def check(md_text, day):
    E, W = [], []
    ids, comps = known_ids(Path(day))
    for t in sorted({m for m in ID.findall(md_text) if looks_like_id(m)}):
        if t not in ids: E.append(f'untraceable video ID {t}: not in trends.json / searches.jsonl / competitors.jsonl - log the search or delete it')
    for n, line in enumerate(md_text.splitlines(), 1):
        prose = re.sub(r'"[^"]*"|“[^”]*”', '', line)   # quoted script lines are dialogue, not claims
        m = ABSOLUTE.search(prose)
        if m: E.append(f'line {n}: absolute claim "{m.group(0)}" - cite competitors.jsonl evidence and hedge ("appears to be underexplored")')
    if re.search(r'underexplored|under-explored|few (similar|competitors)', md_text, re.I):
        p = Path(day) / 'searches.jsonl'
        rows = [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []
        q = {r.get('query') for r in rows}
        if len(rows) < HEDGE_MIN_ROWS or len(q) < HEDGE_MIN_QUERIES:
            E.append(f'"underexplored" needs >= {HEDGE_MIN_ROWS} logged results from >= {HEDGE_MIN_QUERIES} queries (have {len(rows)} from {len(q)})')
    if len(comps) < MIN_COMPETITORS: E.append(f'competitors.jsonl has {len(comps)} records (< {MIN_COMPETITORS}) - search before claiming differentiation')
    for c in comps:
        miss = [f for f in COMP_FIELDS if not str(c.get(f, '')).strip()]
        if miss: E.append(f'competitor {c.get("id")}: missing {miss}')
        if c.get('similarity') not in ('direct', 'loose'): E.append(f'competitor {c.get("id")}: similarity must be direct|loose')
        if c.get('id') and not _in_logs(c['id'], Path(day)):
            W.append(f'competitor {c["id"]}: not found in searches.jsonl/trends.json (was it really searched?)')
    return dict(errors=E, warnings=W)

def _in_logs(vid, day):
    return any(vid in (day / f).read_text() for f in ('trends.json', 'searches.jsonl') if (day / f).exists())

if __name__ == '__main__':
    r = check(Path(sys.argv[1]).read_text(), sys.argv[2])
    print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(1 if r['errors'] else 0)
