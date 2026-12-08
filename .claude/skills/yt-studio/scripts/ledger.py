#!/usr/bin/env python3
"""Append-only record of every script the pipeline produced, approved or rejected, plus duplicate detection.

python3 ledger.py check "topic or title"            -> lists past entries with >= 50% word overlap (exit 1 if any)
python3 ledger.py add '{"topic":..,"title":..,"score":..,"approved":..,"path":..}'
Ledger: research/ledger.jsonl (commit it so history survives the container).
"""
import sys, json, re, datetime
from pathlib import Path

LEDGER = Path('research/ledger.jsonl')
STOP = {'the', 'a', 'an', 'of', 'to', 'in', 'your', 'you', 'is', 'and', 'vs', 'for', 'on', 'my', 'be', 'like', 'how', 'why', 'what'}

def words(s): return {w for w in re.findall(r'[a-z0-9$]+', s.lower()) if w not in STOP}
def overlap(a, b):
    A, B = words(a), words(b)
    return len(A & B) / min(len(A), len(B)) if A and B else 0
def entries(): return [json.loads(l) for l in LEDGER.read_text().splitlines() if l.strip()] if LEDGER.exists() else []
def similar(text, th=0.5): return [e for e in entries() if max(overlap(text, e.get('topic', '')), overlap(text, e.get('title', ''))) >= th]

if __name__ == '__main__':
    cmd, arg = sys.argv[1], sys.argv[2]
    if cmd == 'check':
        hits = similar(arg)
        for e in hits: print(f'possible duplicate: {e["date"]} {e.get("title")} (approved={e.get("approved")})')
        sys.exit(1 if hits else 0)
    if cmd == 'add':
        e = json.loads(arg); e.setdefault('date', datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'))
        LEDGER.parent.mkdir(parents=True, exist_ok=True)
        with LEDGER.open('a') as f: f.write(json.dumps(e, ensure_ascii=False) + '\n')
        print('logged', e.get('title'))
