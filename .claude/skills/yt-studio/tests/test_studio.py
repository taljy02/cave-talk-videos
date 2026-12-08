"""Run: python3 -I tests/test_studio.py (from the yt-studio folder). Offline: no network needed."""
import sys, json, os, tempfile, importlib.util
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]
def mod(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
trends = mod('trends', HERE / 'scripts/trends.py'); score = mod('score', HERE / 'scripts/score.py'); ledger = mod('ledger', HERE / 'scripts/ledger.py')
concept = mod('concept', HERE / 'scripts/concept.py'); beat = mod('beatcheck', HERE / 'scripts/beatcheck.py'); evid = mod('evidence', HERE / 'scripts/evidence.py')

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

# Concept gate: needs 3 angles; a weak scroll-stop sinks an otherwise high angle
Q = list(concept.QUESTIONS)
ang = lambda name, **o: dict(name=name, scores={q: o.get(q, 5) for q in Q}, evidence={q: 'x' for q in Q})
r = concept.rank(dict(angles=[ang('strong'), ang('flashy', scroll_stop=3), ang('meh', interesting=2)]))
assert r['winner'] == 'strong', r
assert concept.rank(dict(angles=[ang('flashy', scroll_stop=3), ang('meh', interesting=2), ang('dull', **{q: 3 for q in Q})]))['winner'] is None
assert 'error' in concept.rank(dict(angles=[ang('a'), ang('b')]))

# Beat sheet: the round-2 caveman failures are caught mechanically
good = dict(runtime=6, median_avd=17, hook_elements=[dict(what='rent slab', size_frac=0.4, on_screen_s=2)],
            cast={'Bru': dict(introduced_at=0.0)},
            beats=[dict(t=0, end=2, shot='Bru on a pile of caves', vo='Narrator: Bru owns twelve caves.', shows={'cave': 12}),
                   dict(t=2, end=4, vo='Narrator: Tok rents one.', clue='weak'),
                   dict(t=4, end=6, vo='Bru: Guess who pays.', reveal=True)])
assert beat.check(good)['errors'] == [], beat.check(good)
assert beat.check(dict(good, cast=dict(good['cast'], Kip=dict(introduced_at=None))))['errors'] == []   # unnamed, never mentioned = fine
bad = json.loads(json.dumps(good))
bad['beats'][0]['vo'] = 'Narrator: Forty caves.'                                   # says 40, draws 12
bad['beats'][2]['text'] = "WHO'S YOUR BRU?"; bad['cast']['Bru']['introduced_at'] = 5   # name before intro
bad['beats'][1]['clue'] = 'strong'                                       # twist spoiled early
bad['hook_elements'][0].update(size_frac=0.05, on_screen_s=0.7)          # tiny, brief clue
errs = ' | '.join(beat.check(bad)['errors'])
for want in ('says 40 cave', 'before being introduced', 'strong clue', 'too small', 'too brief'): assert want in errs, (want, errs)
fast = json.loads(json.dumps(good)); fast['beats'][0]['vo'] = 'Narrator: one two three four five six seven eight nine ten eleven twelve'
assert any('words/s' in e for e in beat.check(fast)['errors'])
gap = dict(good, beats=[dict(t=0, end=1, vo='Narrator: Hi.'), dict(t=1, end=7), dict(t=7, end=8, vo='Narrator: Bye.')], runtime=8, cast={})
assert any('no voice' in e for e in beat.check(gap)['errors'])
gap['beats'][1]['silence'] = 'held beat before reveal'
assert not any('no voice' in e for e in beat.check(gap)['errors'])

# Round-3 review misses now caught: speakerless VO, 0.3 s caption, hook character not in shot, sfx inside a line, VO = caption
r3 = json.loads(json.dumps(good))
r3['hook_elements'][0]['what'] = 'Bru with his hand out'; r3['beats'][0]['shot'] = 'empty cave'
r3['beats'][0]['vo'] = 'Bru owns twelve caves.'
r3['beats'].insert(0, dict(t=0, end=0.3, text='RENT: 1 ROCK')); r3['beats'][1]['t'] = 0.3
r3['beats'][2]['sfx'] = [dict(t=3.0, name='slam')]; r3['beats'][3].update(text='GUESS WHO PAYS', vo='Narrator: Guess who pays.')
c3 = beat.check(r3); e3 = ' | '.join(c3['errors']); w3 = ' | '.join(c3['warnings'])
for want in ('has no speaker', 'needs >=', 'no shot at'): assert want in e3, (want, e3)
for want in ('sits inside the line', 'only repeats'): assert want in w3, (want, w3)

# Evidence: untraceable IDs and "nobody did this" claims are rejected; dialogue and hedged claims are fine
with tempfile.TemporaryDirectory() as d:
    dd = Path(d)
    (dd / 'searches.jsonl').write_text(''.join(json.dumps(dict(id=i)) + '\n' for i in ('l_Ra4rLxWnQ', 'J8E45Van938', 'Wyn-z-pQkho')))
    (dd / 'competitors.jsonl').write_text(''.join(json.dumps(dict(id=i, url='u', title='t', upload_date_est='≈2026-12-07', similarity='direct', difference='x')) + '\n' for i in ('l_Ra4rLxWnQ', 'J8E45Van938', 'Wyn-z-pQkho')))
    e = evid.check('Shelf life (GA5Apk5-veI). Caveman is kept: 0 caveman takes in the logged search.', dd)['errors']
    assert any('GA5Apk5-veI' in x for x in e) and any('absolute claim' in x for x in e), e
    assert any('needs >= 30' in x for x in evid.check('This appears to be an underexplored angle.', dd)['errors'])   # 3 rows is too thin
    (dd / 'searches.jsonl').write_text((dd / 'searches.jsonl').read_text() + ''.join(json.dumps(dict(id=f'x{i}', query=f'q{i % 3}')) + '\n' for i in range(30)))
    ok = evid.check('Closest rival J8E45Van938. This appears to be an underexplored angle in the 3 videos checked. Kip: "Nobody\'s late."', dd)
    assert ok['errors'] == [], ok
    assert evid.check('ease-in-out fresh_share non-central Interesting competitors concepts-r2.json', dd)['errors'] == []
    (dd / 'competitors.jsonl').write_text('')
    assert any('competitors.jsonl has 0' in x for x in evid.check('fine', dd)['errors'])

# Approval gate: high scores alone never pass; every critical check must too
def passing(root):
    (root / 'c.json').write_text(json.dumps(dict(angles=[ang('a'), ang('b'), ang('c')])))
    (root / 'b.json').write_text(json.dumps(good))
    (root / 'r').mkdir(); (root / 'r/searches.jsonl').write_text(''.join(json.dumps(dict(id=i)) + '\n' for i in ('l_Ra4rLxWnQ', 'J8E45Van938', 'Wyn-z-pQkho')))
    (root / 'r/competitors.jsonl').write_text((root / 'r/searches.jsonl').read_text().replace('}', ', "url":"u","title":"t","upload_date_est":"d","similarity":"loose","difference":"x"}'))
    (root / 'p.md').write_text('Closest rival J8E45Van938; differs in format.')
    full = {k: m for k, m in score.RUBRIC.items()}; ev = {k: 'reason' for k in score.RUBRIC}
    return dict(scores=full, evidence=ev, concept='c.json', beats='b.json', package='p.md', research_dir='r',
                checks=dict(hook_stress={'pass': True, 'evidence': 'x'}, simulation={'pass': True, 'evidence': 'x'}),
                estimate=dict(tasks=dict(zip(score.ESTIMATE_TASKS, [0.5, 1, 0, 0, 0.5, 2, 1, 1])), min_h=4, recommended_h=6, simpler=dict(hours=3, tradeoffs='fewer props')))
with tempfile.TemporaryDirectory() as d:
    root = Path(d); base = passing(root)
    V = lambda **o: score.verdict(dict(base, **o), root)
    v = V(); assert v['approved'], v
    assert not V(scores=dict(base['scores'], hook=10))['approved']                       # weak hook despite 95
    assert not V(scores=dict(base['scores'], production_feasibility=5))['approved']      # one area at 50%
    assert not V(disqualifiers=['plagiarism'])['approved']
    assert not V(qc_director_veto=True)['approved']
    assert not V(evidence=dict(base['evidence'], hook=''))['approved']
    assert not V(scores={k: round(m * 0.8) for k, m in score.RUBRIC.items()})['approved']
    assert not V(beats='missing.json')['approved']
    assert not V(checks=dict(base['checks'], simulation={'pass': True}))['approved']    # no evidence
    assert not V(estimate=dict(base['estimate'], recommended_h=20, tasks=dict(base['estimate']['tasks'], editing=16)))['approved']  # over budget
    assert V(estimate=dict(base['estimate'], recommended_h=20, tasks=dict(base['estimate']['tasks'], editing=16)), budget_override=True)['approved']
    assert not V(estimate=dict(base['estimate'], simpler={}))['approved']
    (root / 'b.json').write_text(json.dumps(bad)); assert not V()['approved']            # continuity errors block approval

# Rejection database: incomplete records refused; weak concept routes to a new concept
assert ledger.validate_rejection(dict(idea='x'))
rec = dict(idea='x', scores={'total': 65}, weaknesses=['w'], feedback='f', diagnosis=['A', 'C'], why='y', reusable={'yes': False, 'what': ''}, lessons=['l'])
assert ledger.validate_rejection(rec) == [] and ledger.route(rec['diagnosis']) == 'new_concept' and ledger.route(['C', 'G']) == 'revise_execution'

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
