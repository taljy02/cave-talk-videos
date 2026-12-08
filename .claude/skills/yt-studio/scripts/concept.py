#!/usr/bin/env python3
"""Concept gate: judge creatively diverse angles for a topic BEFORE any script is written.

python3 concept.py research/<day>/concepts.json   -> verdict JSON; exit 0 = an angle is approved for development, 1 = not

concepts.json: {"topic": "...", "iteration": 1, "angles": [{"name": "...", "approach": one of APPROACHES,
                 "premise": "one sentence", "scores": {question: 0-5}, "evidence": {question: "..."},
                 "salvage": "element worth reusing, if any (judge)"}]}
Iteration 1 needs >= 5 angles using >= 4 different approaches; a later iteration needs >= 3.
Scores come from an independent judge agent (references/gates.md §1), never from the angle's author.

Each angle gets one verdict:
  approve_for_development  strong enough to script
  improve                  strong potential, needs a better angle -> one iteration with the Creative Breakthrough agent
  reinvent                 weak as a whole, but one element is worth reusing -> save it to opportunities.py, move on
  reject                   fundamentally weak -> never rewritten
and, when it fails, the reasons grouped as premise / audience_appeal / execution_difficulty / competition / storytelling.
"""
import sys, json, re

QUESTIONS = {  # question: what a 5 means
    'interesting': 'a stranger would retell it',
    'premise_clarity': 'understood in one glance / one sentence, no setup needed',
    'scroll_stop': 'the first frame alone makes someone stop',
    'reason_to_finish': 'a question the viewer needs answered, paid off at the end',
    'differentiation': 'clearly different from logged competitors (competitors.jsonl)',
    'visual': 'the core idea is a big, simple, drawable image',
    'feasibility': 'some version (premium/optimised/simplified, gates.md §8) is buildable with the real toolset without destroying the idea',
}
REASON = {'premise_clarity': 'premise', 'interesting': 'audience_appeal', 'scroll_stop': 'audience_appeal',
          'feasibility': 'execution_difficulty', 'visual': 'execution_difficulty', 'differentiation': 'competition',
          'reason_to_finish': 'storytelling'}
APPROACHES = ('unexpected_angle', 'humour', 'relatable_situation', 'surprising_twist', 'visual_comedy',
              'emotional_story', 'unusual_relationship', 'cinematic_mini_story', 'contradiction', 'proven_format')
CRITICAL = ('premise_clarity', 'scroll_stop')   # a weak one sinks the angle whatever the total
MAX = 5 * len(QUESTIONS)
PASS = 28            # 80% of 35
IMPROVE_MIN = 24     # within reach of a better angle
CRIT_MIN, ANY_MIN, FEAS_MIN = 4, 3, 2   # long builds are handled by production tiers, not by killing the idea
STOP = {'the', 'a', 'an', 'of', 'to', 'in', 'his', 'her', 'and', 'is', 'on', 'with', 'for', 'he', 'she', 'it', 'at', 'by'}

def words(s): return {w for w in re.findall(r'[a-z]+', (s or '').lower()) if w not in STOP}

def judge(a):
    s, ev, problems = a.get('scores', {}), a.get('evidence', {}), []
    for q in QUESTIONS:
        v = s.get(q)
        if not isinstance(v, (int, float)) or not 0 <= v <= 5: problems.append(f'{q}: missing or outside 0-5'); continue
        if not str(ev.get(q, '')).strip(): problems.append(f'{q}: no evidence')
        floor = CRIT_MIN if q in CRITICAL else FEAS_MIN if q == 'feasibility' else ANY_MIN
        if v < floor: problems.append(f'{q} {v}/5 < {floor}' + (' (critical)' if q in CRITICAL else ''))
    num = lambda q: s.get(q) if isinstance(s.get(q), (int, float)) else 0
    total = sum(num(q) for q in QUESTIONS)
    if total < PASS: problems.append(f'total {total}/{MAX} < {PASS}')
    if not problems: verdict = 'approve_for_development'
    elif total >= IMPROVE_MIN and num('premise_clarity') >= 3 and max(num('interesting'), num('reason_to_finish')) >= 4: verdict = 'improve'
    elif str(a.get('salvage') or '').strip() or any(num(q) == 5 for q in ('interesting', 'visual', 'scroll_stop')): verdict = 'reinvent'
    else: verdict = 'reject'
    reasons = sorted({REASON[q] for q in QUESTIONS if num(q) <= 3})
    return dict(name=a.get('name'), approach=a.get('approach'), total=total, verdict=verdict,
                failure_reasons=[] if verdict == 'approve_for_development' else reasons, problems=problems,
                salvage=a.get('salvage'))

def rank(doc):
    angles = doc.get('angles', [])
    order = ['approve_for_development', 'improve', 'reinvent', 'reject']
    res = sorted((judge(a) for a in angles), key=lambda r: (order.index(r['verdict']), -r['total']))
    out = dict(topic=doc.get('topic'), angles=res, winner=None, max=MAX, pass_mark=PASS, warnings=[])
    first = doc.get('iteration', 1) == 1
    need = 5 if first else 3
    if len(angles) < need: out['error'] = f'need >= {need} angles, got {len(angles)}'
    if first:
        appr = {a.get('approach') for a in angles}
        bad = sorted(str(x) for x in appr - set(APPROACHES))
        if bad: out['error'] = f'unknown approach {bad}; use one of {APPROACHES}'
        elif len(appr) < 4: out['error'] = f'only {len(appr)} different approaches - creative diversity needs >= 4'
    for i, a in enumerate(angles):
        for b in angles[i + 1:]:
            A, B = words(a.get('premise')), words(b.get('premise'))
            if A and B and len(A & B) / min(len(A), len(B)) >= 0.5:
                out['warnings'].append(f'near-duplicate premises: "{a.get("name")}" / "{b.get("name")}"')
    if 'error' not in out and res and res[0]['verdict'] == 'approve_for_development': out['winner'] = res[0]['name']
    v = {r['verdict'] for r in res}
    out['next_step'] = ('error' in out and 'fix the angle set') or (out['winner'] and 'hook stress test (gates.md §2)') or \
        ('improve' in v and first and 'one iteration: Creative Breakthrough agent upgrades the "improve" angles, fresh judge re-scores') or \
        ('reinvent' in v and 'save salvage elements with opportunities.py, then next topic') or 'reject topic, next topic'
    return out

if __name__ == '__main__':
    r = rank(json.load(open(sys.argv[1])))
    print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(0 if r['winner'] else 1)
