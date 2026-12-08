#!/usr/bin/env python3
"""Concept gate: rank >= 3 creative angles for a topic BEFORE any script is written.

python3 concept.py research/<day>/concepts.json   -> ranking JSON; exit 0 = a winning angle, 1 = reject the topic

concepts.json: {"topic": "...", "angles": [{"name": "...", "premise": "one sentence",
                 "scores": {question: 0-5}, "evidence": {question: "why, citing searches/competitors.jsonl rows"}}]}
Scores should come from an independent judge agent (references/gates.md §1), not the angle's author.
"""
import sys, json

QUESTIONS = {  # question: what a 5 means
    'interesting': 'a stranger would retell it',
    'premise_clarity': 'understood in one glance / one sentence, no setup needed',
    'scroll_stop': 'the first frame alone makes someone stop',
    'reason_to_finish': 'a question the viewer needs answered, paid off at the end',
    'differentiation': 'clearly different from logged competitors (competitors.jsonl)',
    'visual': 'the core idea is a big, simple, drawable image',
    'feasibility': 'buildable within the budget (default 8 h) with the real toolset',
}
CRITICAL = ('premise_clarity', 'scroll_stop', 'feasibility')   # a weak one sinks the angle whatever the total
MAX = 5 * len(QUESTIONS)
PASS = 28            # 80% of 35
CRIT_MIN, ANY_MIN, MIN_ANGLES = 4, 3, 3

def judge(a):
    s, ev, problems = a.get('scores', {}), a.get('evidence', {}), []
    for q in QUESTIONS:
        v = s.get(q)
        if not isinstance(v, (int, float)) or not 0 <= v <= 5: problems.append(f'{q}: missing or outside 0-5'); continue
        if not str(ev.get(q, '')).strip(): problems.append(f'{q}: no evidence')
        if q in CRITICAL and v < CRIT_MIN: problems.append(f'{q} {v}/5 < {CRIT_MIN} (critical)')
        elif v < ANY_MIN: problems.append(f'{q} {v}/5 < {ANY_MIN}')
    total = sum(v for q, v in s.items() if q in QUESTIONS and isinstance(v, (int, float)))
    if total < PASS: problems.append(f'total {total}/{MAX} < {PASS}')
    return dict(name=a.get('name'), total=total, passed=not problems, problems=problems)

def rank(doc):
    angles = doc.get('angles', [])
    res = sorted((judge(a) for a in angles), key=lambda r: (-r['passed'], -r['total']))
    out = dict(topic=doc.get('topic'), angles=res, winner=None, max=MAX, pass_mark=PASS)
    if len(angles) < MIN_ANGLES: out['error'] = f'need >= {MIN_ANGLES} angles, got {len(angles)}'
    elif res and res[0]['passed']: out['winner'] = res[0]['name']
    return out

if __name__ == '__main__':
    r = rank(json.load(open(sys.argv[1])))
    print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(0 if r['winner'] else 1)
