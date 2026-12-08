"""Run: python3 -I tests/test_studio.py (from the yt-studio folder). Offline: no network needed."""
import sys, json, os, tempfile, importlib.util
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]
def mod(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
trends = mod('trends', HERE / 'scripts/trends.py'); score = mod('score', HERE / 'scripts/score.py'); ledger = mod('ledger', HERE / 'scripts/ledger.py')

# Test 2: a 3-day-old 900k video beats a 5-year-old 50M video on velocity; topic with it scores as rising
old = dict(id='old', views=50_000_000, age_days=1825); new = dict(id='new', views=900_000, age_days=3)
assert trends.velocity(new) > trends.velocity(old) * 10
filler = [dict(id=f'f{i}', views=40_000, age_days=200) for i in range(15)]
rising = trends.score_topic([old, new] + filler)
assert rising['stage'] in ('Emerging', 'Growing'), rising['stage']
assert rising['best_recent']['id'] == 'new'
stale = trends.score_topic([dict(id=f's{i}', views=5_000_000, age_days=900) for i in range(20)])
assert stale['stage'] == 'Saturated', stale['stage']
assert rising['score'] > stale['score'] - 15   # demand alone must not bury a breakout
flat = trends.score_topic([dict(id=f'r{i}', views=100_000, age_days=10) for i in range(8)] + filler)
assert flat['points']['breakout'] == 0, flat['points']     # equal recent videos = no breakout
spike = trends.score_topic([dict(id=f'r{i}', views=10_000, age_days=10) for i in range(8)] + [dict(id='x', views=200_000, age_days=2)])
assert spike['points']['breakout'] == 20, spike['points']

# Test 7: weak scripts are rejected
full = {k: m for k, m in score.RUBRIC.items()}; ev = {k: 'reason' for k in score.RUBRIC}
assert score.verdict(dict(scores=full, evidence=ev))['approved']
low = dict(full, hook=10)                                       # total 95 but weak hook
v = score.verdict(dict(scores=low, evidence=ev)); assert not v['approved'] and any('hook' in p for p in v['problems'])
lopsided = dict(full, production_feasibility=5)                 # total 95, one area at 50%
assert not score.verdict(dict(scores=lopsided, evidence=ev))['approved']
assert not score.verdict(dict(scores=full, evidence=ev, disqualifiers=['plagiarism']))['approved']
assert not score.verdict(dict(scores=full, evidence=ev, qc_director_veto=True))['approved']
assert not score.verdict(dict(scores=full, evidence=dict(ev, hook='')))['approved']     # no evidence = no score
mid = {k: round(m * 0.8) for k, m in score.RUBRIC.items()}
assert not score.verdict(dict(scores=mid, evidence=ev))['approved']                    # 80-ish total

# Duplicate detection
with tempfile.TemporaryDirectory() as d:
    ledger.LEDGER = Path(d) / 'ledger.jsonl'
    ledger.LEDGER.write_text(json.dumps(dict(topic='doomscrolling at 3am', title='When You Doomscroll TOO Long', date='x')) + '\n')
    assert ledger.similar('Doomscroll too long at night')
    assert not ledger.similar('first bad boss')

# Test 9: network failure is reported, never faked
yt = trends.yt
real = yt.fetch
def boom(url, tries=3): raise RuntimeError('simulated outage')
yt.fetch = boom
with tempfile.TemporaryDirectory() as d:
    rep = trends.run(dict(niche='t', queries=['anything']), Path(d))
    assert rep['topics'] == [] and len(rep['errors']) == 2 and 'simulated outage' in rep['errors'][0]
    assert 'Errors' in (Path(d) / 'trends.md').read_text()
yt.fetch = real
print('all offline tests passed')
