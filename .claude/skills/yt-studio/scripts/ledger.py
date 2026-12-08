#!/usr/bin/env python3
"""Append-only record of every script the pipeline produced, approved or rejected, plus duplicate detection.

python3 ledger.py check "topic or title"            -> lists past entries with >= 50% word overlap (exit 1 if any)
python3 ledger.py add '{"topic":..,"title":..,"score":..,"approved":..,"path":..}'
python3 ledger.py reject '{"idea":..,"scores":{..},"weaknesses":[..],"feedback":"..","diagnosis":["A".."H"],"why":"..",
                           "reusable":{"yes":true,"what":".."},"lessons":[".."],"path":".."}'
python3 ledger.py lessons      -> every lesson + how often each failure type occurred (read at the start of each run)
Ledger: research/ledger.jsonl · rejection database: research/rejections.jsonl (commit both).
"""
import sys, json, re, datetime
from pathlib import Path

LEDGER = Path('research/ledger.jsonl')
REJECTIONS = Path('research/rejections.jsonl')
DIAGNOSIS = {'A': 'weak underlying concept', 'B': 'poor script execution', 'C': 'weak opening hook',
             'D': 'poor visual storytelling', 'E': 'production limitations', 'F': 'inaccurate or incomplete research',
             'G': 'continuity problems', 'H': 'insufficient audience engagement'}
REJECT_FIELDS = ('idea', 'scores', 'weaknesses', 'feedback', 'diagnosis', 'why', 'reusable', 'lessons')
STOP = {'the', 'a', 'an', 'of', 'to', 'in', 'your', 'you', 'is', 'and', 'vs', 'for', 'on', 'my', 'be', 'like', 'how', 'why', 'what'}

def words(s): return {w for w in re.findall(r'[a-z0-9$]+', s.lower()) if w not in STOP}
def overlap(a, b):
    A, B = words(a), words(b)
    return len(A & B) / min(len(A), len(B)) if A and B else 0
def entries(): return [json.loads(l) for l in LEDGER.read_text().splitlines() if l.strip()] if LEDGER.exists() else []
def route(diagnosis):
    """A weak concept is replaced, never rewritten; anything else keeps the concept and fixes execution."""
    return 'new_concept' if 'A' in diagnosis else 'revise_execution'
def validate_rejection(e):
    p = [f'missing {f}' for f in REJECT_FIELDS if not e.get(f)]
    p += [f'unknown diagnosis {d}' for d in e.get('diagnosis', []) if d not in DIAGNOSIS]
    ru = e.get('reusable')
    if not (isinstance(ru, dict) and isinstance(ru.get('yes'), bool)): p.append('reusable needs {"yes": bool, "what": ".."}')
    return p
def lessons():
    rs = [json.loads(l) for l in REJECTIONS.read_text().splitlines() if l.strip()] if REJECTIONS.exists() else []
    counts = {}
    for r in rs:
        for d in r.get('diagnosis', []): counts[d] = counts.get(d, 0) + 1
    return dict(rejections=len(rs), failure_types={f'{d} {DIAGNOSIS[d]}': n for d, n in sorted(counts.items(), key=lambda x: -x[1])},
                lessons=[l for r in rs for l in r.get('lessons', [])],
                reusable=[f'{r["idea"]}: {r["reusable"].get("what")}' for r in rs if r.get('reusable', {}).get('yes')])
def similar(text, th=0.5): return [e for e in entries() if max(overlap(text, e.get('topic', '')), overlap(text, e.get('title', ''))) >= th]

if __name__ == '__main__':
    cmd, arg = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else '')
    if cmd == 'lessons':
        print(json.dumps(lessons(), indent=1, ensure_ascii=False)); sys.exit(0)
    if cmd == 'reject':
        e = json.loads(arg); bad = validate_rejection(e)
        if bad: print('rejection record incomplete:', bad); sys.exit(2)
        e.setdefault('date', datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')); e['route'] = route(e['diagnosis'])
        with REJECTIONS.open('a') as f: f.write(json.dumps(e, ensure_ascii=False) + '\n')
        print('rejection logged; next step:', e['route']); sys.exit(0)
    if cmd == 'check':
        hits = similar(arg)
        for e in hits: print(f'possible duplicate: {e["date"]} {e.get("title")} (approved={e.get("approved")})')
        sys.exit(1 if hits else 0)
    if cmd == 'add':
        e = json.loads(arg); e.setdefault('date', datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'))
        LEDGER.parent.mkdir(parents=True, exist_ok=True)
        with LEDGER.open('a') as f: f.write(json.dumps(e, ensure_ascii=False) + '\n')
        print('logged', e.get('title'))
