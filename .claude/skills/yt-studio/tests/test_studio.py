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

# Concept gate: >= 5 creatively diverse angles; four verdicts; a weak scroll-stop sinks an otherwise high angle
Q = list(concept.QUESTIONS)
APP = iter(concept.APPROACHES * 3)
def ang(name, approach=None, premise=None, salvage=None, **o):
    return dict(name=name, approach=approach or next(APP), premise=premise or f'{name} premise words {name}',
                scores={q: o.get(q, 5) for q in Q}, evidence={q: 'x' for q in Q}, salvage=salvage)
five = lambda *a: dict(angles=list(a))
r = concept.rank(five(ang('strong'), ang('flashy', scroll_stop=3), ang('meh', interesting=2, reason_to_finish=2, scroll_stop=4, premise_clarity=4, visual=3, differentiation=3, feasibility=3),
                     ang('almost', interesting=4, differentiation=3, visual=3, feasibility=3, premise_clarity=4, scroll_stop=4, reason_to_finish=3),
                     ang('gem', interesting=2, premise_clarity=2, scroll_stop=2, reason_to_finish=2, differentiation=2, feasibility=2, visual=5)))
V_ = {a['name']: a['verdict'] for a in r['angles']}
assert r['winner'] == 'strong' and V_['strong'] == 'approve_for_development', r
assert V_['almost'] == 'improve' and V_['gem'] == 'reinvent' and V_['meh'] == 'reject', V_
assert 'premise' in [a for a in r['angles'] if a['name'] == 'gem'][0]['failure_reasons']
long_build = concept.rank(five(*(ang(f'x{i}', feasibility=2) for i in range(5))))      # hard to build is not fatal
assert long_build['winner'], long_build
same = concept.rank(dict(angles=[ang(f's{i}', approach='humour') for i in range(5)]))
assert same.get('error') and not same['winner']                                          # no creative diversity
assert 'error' in concept.rank(five(ang('a'), ang('b'), ang('c')))                       # too few angles
dup = concept.rank(five(*(ang(f'd{i}', premise='tok pays rent with rocks from his cave') for i in range(5))))
assert dup['warnings']
it2 = concept.rank(dict(iteration=2, angles=[ang('a', approach='humour'), ang('b', approach='humour'), ang('c', approach='humour')]))
assert it2['winner']                                                                     # iteration 2 needs only 3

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
    assert any('go viral' in x for x in evid.check('This rent video will go viral.', dd)['errors'])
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
    (root / 'c.json').write_text(json.dumps(five(ang('a'), ang('b'), ang('c'), ang('d'), ang('e'))))
    (root / 'b.json').write_text(json.dumps(good))
    (root / 'r').mkdir(); (root / 'r/searches.jsonl').write_text(''.join(json.dumps(dict(id=i)) + '\n' for i in ('l_Ra4rLxWnQ', 'J8E45Van938', 'Wyn-z-pQkho')))
    (root / 'r/competitors.jsonl').write_text((root / 'r/searches.jsonl').read_text().replace('}', ', "url":"u","title":"t","upload_date_est":"d","similarity":"loose","difference":"x"}'))
    (root / 'p.md').write_text('Closest rival J8E45Van938; differs in format.')
    full = {k: m for k, m in score.RUBRIC.items()}; ev = {k: 'reason' for k in score.RUBRIC}
    return dict(scores=full, evidence=ev, concept='c.json', beats='b.json', package='p.md', research_dir='r',
                checks=dict(hook_stress={'pass': True, 'evidence': 'x'}, simulation={'pass': True, 'evidence': 'x'}),
                estimate=dict(premium=tier(14), optimised=tier(6), simplified=dict(tier(3), concept_intact=True), chosen='optimised'))
def tier(h):
    t = dict(zip(score.ESTIMATE_TASKS, [0.5, 1, 0, 0, 0.5, h - 4.5, 1, 1.5]))
    return dict(tasks=t, hours=h, quality=f'{h} h quality notes')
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
    pend = V(estimate=dict(base['estimate'], chosen='premium'))                         # 14 h > 8 h budget
    assert pend['decision'] == 'approved_pending_budget' and not pend['approved'] and not pend['problems'], pend
    assert V(estimate=dict(base['estimate'], chosen='premium'), budget_approved_h=15)['decision'] == 'approved'
    assert V(estimate=dict(base['estimate'], simplified=dict(tier(3), concept_intact=False)))['decision'] == 'rejected'
    assert V(estimate=dict(base['estimate'], premium=tier(4)))['decision'] == 'rejected'            # premium cheaper than optimised
    assert V(estimate={k: v for k, v in base['estimate'].items() if k != 'simplified'})['decision'] == 'rejected'
    pend_bad = V(estimate=dict(base['estimate'], chosen='premium'), qc_director_veto=True)
    assert pend_bad['decision'] == 'rejected'                                            # budget never rescues quality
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
# Market: tiny samples are never called weak; breakout patterns are classified
mk = mod('market', HERE / 'scripts/market.py')
few = mk.analyse([dict(id=f'v{i}', views=100, age_days=10, short=True, query='q') for i in range(10)])
assert few['short']['classification'] == 'insufficient_evidence'
weak = mk.analyse([dict(id=f'v{i}', views=300, age_days=10 + i, short=True, query=f'q{i % 3}') for i in range(50)])
assert weak['short']['classification'] == 'weak_niche', weak['short']['classification']
sat = mk.analyse([dict(id=f'o{i}', views=2_000_000, age_days=900, short=True, query=f'q{i % 3}') for i in range(20)] +
                 [dict(id=f'n{i}', views=500, age_days=20, short=True, query=f'q{i % 3}') for i in range(40)])
assert sat['short']['classification'] == 'oversaturated_format', sat['short']['classification']
em = mk.analyse([dict(id=f'o{i}', views=200_000, age_days=400, short=True, query=f'q{i % 3}') for i in range(35)] +
                [dict(id=f'n{i}', views=600_000, age_days=5, short=True, query=f'q{i % 3}') for i in range(10)])
assert em['short']['classification'] == 'emerging_opportunity', em['short']['classification']
assert em['short']['outliers'] and em['short']['outliers'][0]['baseline'] == 'format p75'

# Opportunity DB: dedupe, rejected concepts flagged, only reusable elements revisited
op = mod('opportunities', HERE / 'scripts/opportunities.py')
runlog = mod('runlog', HERE / 'scripts/runlog.py')
with tempfile.TemporaryDirectory() as d:
    op.DB = Path(d) / 'opp.jsonl'
    assert op.add(dict(type='rejected_concept', title='paying rent with my own walls', detail='tok chisels cave to pay bru', topic='rich vs poor', source='x'))[0]
    assert op.add(dict(type='visual_idea', title='rent becomes landlord mountain', detail='pile of rent rocks is his throne', topic='rich vs poor', source='x'))[0]
    assert not op.add(dict(type='visual_idea', title='rent becomes the landlord mountain', detail='pile of rent rocks is his throne', topic='rent', source='y'))[0]
    assert not op.add(dict(type='banana', title='t', detail='d', topic='t', source='s'))[0]
    assert op.seen('Tok pays rent by chiseling his own cave walls') and not op.seen('a dog learns to skate')
    (Path(d) / 'trends.json').write_text(json.dumps(dict(topics=[dict(query='rich vs poor', stage='Trending', score=80)])))
    rv = op.revisit(d); assert [x['type'] for x in rv] == ['visual_idea'], rv      # the rejected concept itself never comes back

    # Run log: second start the same day is refused; a failed run may be retried
    runlog.LOG = Path(d) / 'runs.jsonl'
    assert runlog.start('daily')[0] == 0 and runlog.start('daily')[0] == 3              # in progress
    runlog.log(dict(event='finish', kind='daily', status='failed'))
    assert runlog.start('daily')[0] == 0                                                # retry after failure allowed
    runlog.log(dict(event='finish', kind='daily', status='ok'))
    assert runlog.start('daily')[0] == 3 and runlog.start('weekly')[0] == 0             # done today; weekly separate

    # Never report success for a half-run; retries capped; duplicates logged
    runlog.LOG = Path(d) / 'runs2.jsonl'
    runlog.log(dict(event='preflight', kind='daily', status='ok'))                     # preflight runs before start
    assert runlog.start('daily')[0] == 0
    for st in ('research', 'market', 'concepts'): runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    code, msg = runlog.finish('daily', 'no_script', 'x'); assert code == 1 and 'report' in msg and 'saved' in msg, msg
    assert runlog.runs()[-1]['status'] == 'partial'
    assert runlog.start('daily')[0] == 0                                                # partial counts as not done: retry
    runlog.log(dict(event='preflight', kind='daily', status='ok'))
    for st in ('research', 'market', 'concepts', 'report', 'saved'): runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    assert runlog.finish('daily', 'ok', 'x')[0] == 1                                    # ok needs the script steps too
    assert runlog.start('daily')[0] == 0
    runlog.log(dict(event='preflight', kind='daily', status='ok'))
    for st in ('research', 'market', 'concepts', 'report', 'saved'): runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    assert runlog.finish('daily', 'no_script', 'nothing qualified')[0] == 0
    assert runlog.start('daily')[0] == 3 and runlog.runs()[-1]['event'] == 'duplicate'
    # Preflight runs BEFORE start (the documented order) and must count; an earlier run's preflight must not
    runlog.LOG = Path(d) / 'runs4.jsonl'
    steps5 = ('research', 'market', 'concepts', 'report', 'saved')
    runlog.log(dict(event='preflight', kind='daily', status='ok'))
    assert runlog.start('daily')[0] == 0
    for st in steps5: runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    assert runlog.finish('daily', 'no_script', 'preflight before start')[0] == 0, runlog.runs()[-1]
    runlog.LOG = Path(d) / 'runs5.jsonl'
    runlog.log(dict(event='preflight', kind='daily', status='ok'))
    assert runlog.start('daily')[0] == 0; runlog.log(dict(event='finish', kind='daily', status='failed'))
    assert runlog.start('daily')[0] == 0                                                # retry without a fresh preflight
    for st in steps5: runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    code, msg = runlog.finish('daily', 'no_script', 'x'); assert code == 1 and 'preflight' in msg, msg
    runlog.LOG = Path(d) / 'runs6.jsonl'
    runlog.log(dict(event='preflight', kind='daily', status='failed'))
    assert runlog.start('daily')[0] == 0
    for st in steps5: runlog.log(dict(event='step', kind='daily', name=st, status='ok'))
    assert runlog.finish('daily', 'no_script', 'x')[0] == 1                             # a failed preflight never counts
    runlog.LOG = Path(d) / 'runs3.jsonl'
    for _ in range(3): assert runlog.start('daily')[0] == 0; runlog.log(dict(event='finish', kind='daily', status='failed'))
    assert runlog.start('daily')[0] == 3                                                # 3 failed attempts: wait for tomorrow

# Storyboard: key element under the Shorts UI or too small is an error; intended crop allowed; cost sums tokens per stage
sb = mod('storyboard', HERE / 'scripts/storyboard.py')
fr = lambda els: dict(frames=[dict(t='0', elements=els)])
ok = sb.check(fr([dict(name='mammoth', shape='ellipse', x=100, y=600, w=600, h=700, key=True)]))
assert ok['errors'] == [], ok
assert sb.check(fr([dict(name='Bru', shape='rect', x=900, y=900, w=180, h=600, key=True)]))['errors']            # under the action column
assert sb.check(fr([dict(name='fish', shape='rect', x=400, y=800, w=100, h=100, key=True)]))['errors']            # 5% of frame height
assert sb.check(fr([dict(name='m', shape='rect', x=-700, y=600, w=900, h=700, key=True)]))['errors']               # mostly off-frame
assert not sb.check(fr([dict(name='m', shape='rect', x=-700, y=600, w=900, h=700, key=True, crop=True)]))['errors']
assert sb.check(fr([dict(name='cap', shape='text', x=100, y=300, w=500, h=40, text='hi')]))['warnings']
with tempfile.TemporaryDirectory() as d2:
    sb.render(fr([dict(name='mammoth', shape='ellipse', x=100, y=600, w=600, h=700, key=True)]), Path(d2) / 'b.png')
    assert (Path(d2) / 'b.png').stat().st_size > 1000
    runlog.LOG = Path(d2) / 'runs.jsonl'; runlog.COSTS = Path(d2) / 'costs.json'
    runlog.log(dict(event='agent', kind='daily', stage='concept', role='judge', tokens=100000, status='ok'))
    runlog.log(dict(event='agent', kind='daily', stage='concept', role='judge', tokens=None, status='failed'))
    c = runlog.cost('all'); assert c['tokens'] == 100000 and c['by_stage']['concept']['failed'] == 1 and 'not set' in c['approx_usd']
    runlog.COSTS.write_text(json.dumps(dict(usd_per_mtok=10, source='test')))
    assert runlog.cost('all')['approx_usd'] == 1.0 and 'UNRELIABLE' in runlog.cost('all')['approx_usd_note']
    runlog.PENDING = Path(d2) / 'pending.jsonl'
    assert runlog.pending('add', 'j1', 'concept', 'judge', 'in.json')[0]['id'] == 'j1'
    assert runlog.pending('fail', 'j1', 'usage limit')[0]['status'] == 'open'          # a failed call stays open
    assert runlog.pending('done', 'j1') == [] and runlog.pending('list') == []

# Sources: cache prevents a second fetch; channel baseline uses same-format peers and labels numbers; missing stays missing
src = mod('sources', HERE / 'scripts/sources.py')
with tempfile.TemporaryDirectory() as d:
    cwd = os.getcwd(); os.chdir(d)
    try:
        calls = []
        src.yt.search = lambda q, since=None: calls.append(q) or [dict(id='v1', short=False, title='t', views=100, age_days=2, channel='c', channel_url='/@c')]
        src.search('q', 'D'); src.search('q', 'D'); assert calls == ['q'], calls
        assert len(Path('research/D/searches.jsonl').read_text().splitlines()) == 1
        src._tab = lambda url: [dict(id=f'p{i}', short=url.endswith('/shorts'), title='', views=1000, age_days=10) for i in range(8)]
        b = src.baseline('v1', 'D', rows=[dict(id='v1', short=False, views=20000, channel_url='/@c')])
        assert b['ratio'] == 20.0 and b['ratio_label'].startswith('estimated') and b['views_label'].startswith('verified'), b
        assert src.baseline('zz', 'D', rows=[])['label'] == 'missing'
        assert src.baseline('v2', 'D', rows=[dict(id='v2', short=True, views=5)])['label'] == 'missing'
        src.PROBES = {'ok_src': lambda: True, 'down_src': lambda: (_ for _ in ()).throw(RuntimeError('boom'))}
        st = src.status('D'); assert st['ok_src'] == 'ok' and st['down_src'].startswith('unavailable') and st['google_trends'].startswith('missing')

        # Daily report: computed counts + required notes; monthly review aggregates
        Path('research/D/sources.json').write_text(json.dumps(dict(sources=st)))
        rep = mod('report', HERE / 'scripts/report.py')
        assert any('notes.md missing' in p for p in rep.build('D'))
        Path('research/D/notes.md').write_text('\n'.join(f'## {s}\nx' for s in rep.NOTE_SECTIONS))
        assert rep.build('D') == [] and 'Videos analysed:** 1 unique' in Path('research/D/report.md').read_text()
        mon = mod('monthly', HERE / 'scripts/monthly.py')
        Path('research/2026-01-05').mkdir(parents=True)
        Path('research/runs.jsonl').write_text(json.dumps(dict(event='finish', kind='daily', status='no_script', at='2026-01-05T11:00:00')) + '\n')
        m = mon.build('2026-01'); assert m['research_runs'] == 1 and Path('research/monthly/2026-01.md').exists()
    finally: os.chdir(cwd)
print('all offline tests passed')
