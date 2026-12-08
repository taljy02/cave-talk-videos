#!/usr/bin/env python3
"""Approval gate for a script. Usage: python3 score.py review.json  -> prints verdict JSON; exit 0 approved, 1 rejected.

review.json: {"scores": {criterion: points}, "evidence": {criterion: "why"}, "disqualifiers": ["plagiarism", ...],
              "qc_director_veto": false}
Rules: every criterion scored with evidence; total >= 85; no criterion below 60% of its max (a high average
cannot hide a weak area); hook >= 12/15; any disqualifier or QC veto rejects regardless of score.
"""
import sys, json

RUBRIC = {'topic_demand': 15, 'hook': 15, 'packaging': 15, 'retention': 15, 'emotion_shareability': 15,
          'story_originality': 10, 'production_feasibility': 10, 'interaction': 5}
DISQUALIFIERS = {'plagiarism', 'serious_factual_error', 'misleading_central_claim', 'weak_or_misleading_hook',
                 'unworkable_production', 'unsupported_claim_as_fact'}
PASS, FLOOR, HOOK_MIN = 85, 0.6, 12

def verdict(r):
    s, ev, problems = r.get('scores', {}), r.get('evidence', {}), []
    for k, mx in RUBRIC.items():
        v = s.get(k)
        if not isinstance(v, (int, float)) or not 0 <= v <= mx: problems.append(f'{k}: score missing or outside 0-{mx}')
        elif not str(ev.get(k, '')).strip(): problems.append(f'{k}: no evidence given')
        elif v < FLOOR * mx: problems.append(f'{k}: {v}/{mx} below the {int(FLOOR * 100)}% floor')
    if set(s) - set(RUBRIC): problems.append(f'unknown criteria: {sorted(set(s) - set(RUBRIC))}')
    bad = [d for d in r.get('disqualifiers', []) if d not in DISQUALIFIERS]
    if bad: problems.append(f'unknown disqualifiers: {bad}')
    total = round(sum(v for k, v in s.items() if k in RUBRIC and isinstance(v, (int, float))), 1)
    if isinstance(s.get('hook'), (int, float)) and s['hook'] < HOOK_MIN: problems.append(f'hook {s["hook"]}/15 below {HOOK_MIN}')
    dq = sorted(set(r.get('disqualifiers', [])) & DISQUALIFIERS)
    if dq: problems.append(f'disqualified: {dq}')
    if r.get('qc_director_veto'): problems.append('Critical QC Director veto')
    if total < PASS: problems.append(f'total {total} < {PASS}')
    return dict(total=total, approved=not problems, problems=problems)

if __name__ == '__main__':
    v = verdict(json.load(open(sys.argv[1])))
    print(json.dumps(v, indent=1)); sys.exit(0 if v['approved'] else 1)
