#!/usr/bin/env python3
"""Creative opportunity database - the system's long-term creative memory (research/opportunities.jsonl).

python3 opportunities.py add '{"type":..,"title":..,"detail":..,"topic":..,"source":"path"}'  -> exit 1 if a near-duplicate exists
python3 opportunities.py list [type]
python3 opportunities.py seen "<premise>"          -> exit 1 if it matches a rejected concept (don't re-present it as-is)
python3 opportunities.py revisit research/<day>    -> stored ideas whose topic is now Emerging/Growing/Trending in trends.json
Types: successful_concept, rejected_concept, salvageable, unexplored_angle, hook, visual_idea, format, competitor_gap
"""
import sys, json, re, datetime
from pathlib import Path

DB = Path('research/opportunities.jsonl')
TYPES = ('successful_concept', 'rejected_concept', 'salvageable', 'unexplored_angle', 'hook', 'visual_idea', 'format', 'competitor_gap')
LIVE = ('Emerging', 'Growing', 'Trending')
STOP = set('the a an of to in and is on for with his her he she it at by my your you vs be like how'.split())

def words(s): return {w for w in re.findall(r"[a-z0-9$]+", (s or '').lower()) if w not in STOP}
def overlap(a, b):
    A, B = words(a), words(b)
    return len(A & B) / min(len(A), len(B)) if A and B else 0
def entries(): return [json.loads(l) for l in DB.read_text().splitlines() if l.strip()] if DB.exists() else []

def add(e):
    miss = [k for k in ('type', 'title', 'detail', 'topic', 'source') if not str(e.get(k, '')).strip()]
    if miss: return False, f'missing {miss}'
    if e['type'] not in TYPES: return False, f'type must be one of {TYPES}'
    for x in entries():
        if x['type'] == e['type'] and overlap(x['title'] + ' ' + x['detail'], e['title'] + ' ' + e['detail']) >= 0.6:
            return False, f'near-duplicate of {x["id"]} "{x["title"]}" - update that idea instead'
    e.setdefault('date', datetime.date.today().isoformat())
    e['id'] = f'{e["type"][:4]}-{len(entries()) + 1:04d}'
    DB.parent.mkdir(parents=True, exist_ok=True)
    with DB.open('a') as f: f.write(json.dumps(e, ensure_ascii=False) + '\n')
    return True, e['id']

def seen(premise):
    return [x for x in entries() if x['type'] == 'rejected_concept' and overlap(premise, x['title'] + ' ' + x['detail']) >= 0.5]

def revisit(day):
    p = Path(day) / 'trends.json'
    topics = [t for t in json.loads(p.read_text())['topics'] if t['stage'] in LIVE] if p.exists() else []
    out = []
    for x in entries():
        if x['type'] in ('rejected_concept', 'successful_concept'): continue   # only reusable elements come back, never a whole rejected concept
        hits = [f'{t["query"]} ({t["stage"]} {t["score"]})' for t in topics if overlap(x['topic'], t['query']) >= 0.5]
        if hits: out.append(dict(id=x['id'], type=x['type'], title=x['title'], now_live=hits))
    return out

if __name__ == '__main__':
    cmd = sys.argv[1]; arg = sys.argv[2] if len(sys.argv) > 2 else ''
    if cmd == 'add':
        ok, msg = add(json.loads(arg)); print(('added ' if ok else 'not added: ') + msg); sys.exit(0 if ok else 1)
    if cmd == 'list':
        for x in entries():
            if not arg or x['type'] == arg: print(f'{x["id"]} [{x["type"]}] {x["title"]} - {x["detail"][:90]}')
    if cmd == 'seen':
        hits = seen(arg)
        for x in hits: print(f'already rejected: {x["id"]} {x["date"]} "{x["title"]}" - only re-present with a genuinely new angle')
        sys.exit(1 if hits else 0)
    if cmd == 'revisit': print(json.dumps(revisit(arg), indent=1, ensure_ascii=False))
