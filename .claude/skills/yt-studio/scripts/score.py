#!/usr/bin/env python3
"""Approval gate for a script. Usage: python3 score.py review.json  -> verdict JSON; exit 0 approved, 1 rejected, 2 approved on quality but the
chosen production version needs the user's budget approval.

review.json: {"scores": {criterion: points}, "evidence": {criterion: "why"}, "disqualifiers": [...], "qc_director_veto": false,
  "concept": "research/<day>/concepts.json", "beats": "research/<day>/<slug>.beats.json",
  "package": "research/<day>/<slug>.md", "research_dir": "research/<day>",
  "checks": {"hook_stress": {"pass": true, "evidence": ".."}, "simulation": {"pass": true, "evidence": ".."}},
  "estimate": {"premium": {"tasks": {category: h}, "hours": .., "quality": ".."}, "optimised": {..},
               "simplified": {.., "concept_intact": true}, "chosen": "optimised"},
  "budget_h": 8, "budget_approved_h": null}
Rules: total >= 85; each criterion >= 60% of its max; hook >= 12/15; concept, script and production group scores each
>= 80%; every critical check passes (concept gate, beat-sheet continuity/reveal/pacing, research evidence, hook stress
test, pre-production simulation, three complete production versions); any disqualifier or QC veto rejects. Budget is
never a quality failure: a chosen version over budget gives decision approved_pending_budget for the user to decide.
Paths are relative to the repo root; the linked gates are re-run here, so their results cannot be typed in by hand.
"""
import sys, json, importlib.util
from pathlib import Path

RUBRIC = {'topic_demand': 15, 'hook': 15, 'packaging': 15, 'retention': 15, 'emotion_shareability': 15,
          'story_originality': 10, 'production_feasibility': 10, 'interaction': 5}
GROUPS = {'concept': ('topic_demand', 'story_originality', 'interaction'),                 # /30
          'script': ('hook', 'retention', 'emotion_shareability'),                          # /45
          'production': ('packaging', 'production_feasibility')}                            # /25
DISQUALIFIERS = {'plagiarism', 'serious_factual_error', 'misleading_central_claim', 'weak_or_misleading_hook',
                 'unworkable_production', 'unsupported_claim_as_fact'}
ESTIMATE_TASKS = ('research', 'scriptwriting', 'image_generation', 'video_generation', 'voiceover', 'editing',
                  'sound_design', 'quality_control')
PASS, FLOOR, GROUP_FLOOR, HOOK_MIN, BUDGET_H = 85, 0.6, 0.8, 12, 8
HERE = Path(__file__).resolve().parent

def _mod(name):
    s = importlib.util.spec_from_file_location(name, HERE / f'{name}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m

TIERS = ('premium', 'optimised', 'simplified')

def estimate_problems(e):
    """Three production versions, each with per-task hours and honest quality notes. Quality problems only - the
    budget is a separate decision for the user (see verdict)."""
    if not e: return ['estimate: missing (needs premium / optimised / simplified versions)']
    p = []
    for tier in TIERS:
        t = (e.get(tier) or {})
        tasks = t.get('tasks') or {}
        miss = [k for k in ESTIMATE_TASKS if not isinstance(tasks.get(k), (int, float))]
        if miss: p.append(f'estimate.{tier}: no hours for {miss} (0 when not needed)'); continue
        h = t.get('hours')
        if not isinstance(h, (int, float)): p.append(f'estimate.{tier}: hours missing'); continue
        if abs(sum(tasks.values()) - h) > 0.1 * h + 0.5: p.append(f'estimate.{tier}: tasks add up to {sum(tasks.values())} h, hours says {h} h')
        if not str(t.get('quality', '')).strip(): p.append(f'estimate.{tier}: describe the quality / trade-offs')
    hs = [(e.get(t) or {}).get('hours') for t in TIERS]
    if all(isinstance(h, (int, float)) for h in hs) and not hs[0] >= hs[1] >= hs[2]: p.append('estimate: hours must fall premium >= optimised >= simplified')
    if (e.get('simplified') or {}).get('concept_intact') is not True: p.append('estimate.simplified: must keep the concept intact ("concept_intact": true) - a version that destroys the idea is not a version')
    if e.get('chosen') not in TIERS: p.append(f'estimate: "chosen" must be one of {TIERS}')
    return p

def verdict(r, root=Path('.')):
    s, ev, problems = r.get('scores', {}), r.get('evidence', {}), []
    for k, mx in RUBRIC.items():
        v = s.get(k)
        if not isinstance(v, (int, float)) or not 0 <= v <= mx: problems.append(f'{k}: score missing or outside 0-{mx}')
        elif not str(ev.get(k, '')).strip(): problems.append(f'{k}: no evidence given')
        elif v < FLOOR * mx: problems.append(f'{k}: {v}/{mx} below the {int(FLOOR * 100)}% floor')
    if set(s) - set(RUBRIC): problems.append(f'unknown criteria: {sorted(set(s) - set(RUBRIC))}')
    num = lambda k: s[k] if isinstance(s.get(k), (int, float)) else 0
    groups = {g: dict(score=sum(num(k) for k in ks), max=sum(RUBRIC[k] for k in ks)) for g, ks in GROUPS.items()}
    for g, x in groups.items():
        if x['score'] < GROUP_FLOOR * x['max']: problems.append(f'{g} score {x["score"]}/{x["max"]} below {int(GROUP_FLOOR * 100)}%')
    bad = [d for d in r.get('disqualifiers', []) if d not in DISQUALIFIERS]
    if bad: problems.append(f'unknown disqualifiers: {bad}')
    total = round(sum(num(k) for k in RUBRIC), 1)
    if isinstance(s.get('hook'), (int, float)) and s['hook'] < HOOK_MIN: problems.append(f'hook {s["hook"]}/15 below {HOOK_MIN}')
    dq = sorted(set(r.get('disqualifiers', [])) & DISQUALIFIERS)
    if dq: problems.append(f'disqualified: {dq}')
    if r.get('qc_director_veto'): problems.append('Critical QC Director veto')
    if total < PASS: problems.append(f'total {total} < {PASS}')

    # critical checks - linked files are re-checked, reviewer judgements need evidence
    checks = {}
    def need(key, label):
        p = r.get(key)
        if not p or not (root / p).exists(): problems.append(f'{label}: file "{p}" missing'); return None
        return root / p
    if (p := need('concept', 'concept gate')):
        c = _mod('concept').rank(json.loads(p.read_text())); checks['concept_gate'] = bool(c['winner'])
        if not c['winner']: problems.append('concept gate: no angle passed')
    if (p := need('beats', 'beat sheet')):
        b = _mod('beatcheck').check(json.loads(p.read_text())); checks['continuity_reveal_pacing'] = not b['errors']
        problems += [f'beat sheet: {e}' for e in b['errors']]
    if (p := need('package', 'package')) and (d := need('research_dir', 'research dir')):
        x = _mod('evidence').check(p.read_text(), d); checks['evidence'] = not x['errors']
        problems += [f'evidence: {e}' for e in x['errors']]
    for k in ('hook_stress', 'simulation'):
        c = (r.get('checks') or {}).get(k) or {}
        checks[k] = bool(c.get('pass')) and bool(str(c.get('evidence', '')).strip())
        if not checks[k]: problems.append(f'{k}: not passed or no evidence')
    ep = estimate_problems(r.get('estimate'))
    checks['estimate'] = not ep; problems += ep
    # budget: never a quality failure. Over budget -> the user decides (approve hours, or pick a cheaper tier)
    budget = r.get('budget_approved_h') or r.get('budget_h', BUDGET_H)
    e = r.get('estimate') or {}
    hours = (e.get(e.get('chosen')) or {}).get('hours')
    over = isinstance(hours, (int, float)) and hours > budget
    decision = 'rejected' if problems else ('approved_pending_budget' if over else 'approved')
    return dict(total=total, groups=groups, checks=checks, decision=decision, approved=decision == 'approved',
                budget=dict(chosen=e.get('chosen'), hours=hours, budget_h=budget,
                            options={t: (e.get(t) or {}).get('hours') for t in TIERS}),
                problems=problems)

if __name__ == '__main__':
    v = verdict(json.load(open(sys.argv[1])))
    print(json.dumps(v, indent=1)); sys.exit({'approved': 0, 'rejected': 1, 'approved_pending_budget': 2}[v['decision']])
