#!/usr/bin/env python3
"""Run log for the scheduled workflow: preflight checks, duplicate-run prevention, success/failure record.

python3 runlog.py preflight                 -> checks research/ is writable, YouTube search works, git remote reachable;
                                               logs a failed run and exits 1 if any check fails
python3 runlog.py start daily|weekly        -> exit 3 if that run already finished today, is still in progress (< 3 h),
                                               or has failed MAX_ATTEMPTS times today (then it waits for tomorrow)
python3 runlog.py step <name> ok|failed "note"            -> record a workflow step (STEPS below)
python3 runlog.py agent <stage> <role> <tokens|-> ok|failed|retry  -> record one agent call (tokens from the Agent result)
python3 runlog.py finish daily|weekly ok|no_script|failed "note"
                                            -> ok/no_script is downgraded to "partial" (exit 1) unless every required
                                               step was logged ok today: never report success for a half-run
python3 runlog.py status                    -> last 10 runs
python3 runlog.py health [day]              -> automation health check -> research/<day>/health.json (exit 1 on any FAIL)
python3 runlog.py agent ... [model] [in_tokens] [out_tokens]  -> optional extra fields (use "-" for unknown)
python3 runlog.py pending add <id> <stage> <role> <input_file>  -> record an agent call BEFORE making it (the exact task + inputs)
python3 runlog.py pending done <id> | fail <id> "<reason>"       -> close it; a failed/usage-limited call stays open (stage incomplete)
python3 runlog.py pending list                                  -> open calls to resume first (exit 1 if any are open)
python3 runlog.py cost [day|all]            -> agent calls + subagent tokens per stage (and approximate USD when research/costs.json
                                               gives {"usd_per_mtok": <blended rate>, "source": "..."}); calls without tokens are listed
Log: research/runs.jsonl (committed with research/).
"""
import sys, json, datetime, subprocess, importlib.util
from pathlib import Path

LOG = Path('research/runs.jsonl')
HERE = Path(__file__).resolve().parent
STALE_H = 3
MAX_ATTEMPTS = 3
STEPS = ('preflight', 'research', 'market', 'concepts', 'report', 'saved')   # required for ok / no_script
SCRIPT_STEPS = ('script', 'review_r1', 'revise', 'review_r2', 'gate')        # also required for ok (a script was approved)

def now(): return datetime.datetime.now(datetime.timezone.utc)
def runs(): return [json.loads(l) for l in LOG.read_text().splitlines() if l.strip()] if LOG.exists() else []
def log(e):
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open('a') as f: f.write(json.dumps(dict(e, at=now().isoformat(timespec='seconds')), ensure_ascii=False) + '\n')

def start(kind):
    today = now().date().isoformat()
    mine = [r for r in runs() if r['kind'] == kind and r['at'][:10] == today]
    def refuse(msg): log(dict(event='duplicate', kind=kind, note=msg)); return 3, msg
    if any(r['event'] == 'finish' and r['status'] in ('ok', 'no_script') for r in mine): return refuse(f'duplicate: {kind} run already finished today')
    open_ = [r for r in mine if r['event'] == 'start']
    if len(open_) > len([r for r in mine if r['event'] == 'finish']):
        age = (now() - datetime.datetime.fromisoformat(open_[-1]['at'])).total_seconds() / 3600
        if age < STALE_H: return refuse(f'duplicate: {kind} run in progress since {open_[-1]["at"]}')
        log(dict(event='finish', kind=kind, status='failed', note=f'abandoned after {age:.1f} h (no finish logged)'))
    if len(open_) >= MAX_ATTEMPTS: return refuse(f'{kind}: {len(open_)} attempts today, giving up until tomorrow')
    log(dict(event='start', kind=kind, attempt=len(open_) + 1)); return 0, f'{kind} run started (attempt {len(open_) + 1})'

def since_start(kind):
    rs, i = runs(), 0
    for j, r in enumerate(rs):
        if r['event'] == 'start' and r['kind'] == kind: i = j
    while i > 0 and rs[i - 1]['event'] == 'preflight': i -= 1   # the workflow runs preflight just before start
    return rs[i:]

def preflight_before_start(kind):
    """The workflow runs `preflight` BEFORE `start`, so since_start() never sees it. Return the preflight logged just
    before this run's start: same day, within STALE_H, with no other run's start/finish in between (an earlier run's
    preflight never counts for this one)."""
    rs = runs()
    i = max((j for j, r in enumerate(rs) if r['event'] == 'start' and r['kind'] == kind), default=None)
    if i is None: return None
    t0 = datetime.datetime.fromisoformat(rs[i]['at'])
    for r in reversed(rs[:i]):
        if r['event'] in ('start', 'finish') and r['kind'] == kind: return None
        if r['event'] == 'preflight':
            age = (t0 - datetime.datetime.fromisoformat(r['at'])).total_seconds() / 3600
            return r if r['at'][:10] == rs[i]['at'][:10] and 0 <= age < STALE_H else None
    return None

def finish(kind, status, note):
    if status in ('ok', 'no_script'):
        cur = since_start(kind)
        pre = preflight_before_start(kind)
        okd = {r['name'] for r in cur if r['event'] == 'step' and r['status'] == 'ok'} | \
              {'preflight' for r in cur if r['event'] == 'preflight' and r['status'] == 'ok'} | \
              ({'preflight'} if pre and pre['status'] == 'ok' else set())
        need = STEPS + (SCRIPT_STEPS if status == 'ok' else ())
        missing = [s for s in need if s not in okd] if kind == 'daily' else []
        if missing:
            log(dict(event='finish', kind=kind, status='partial', note=f'{note} | missing steps: {", ".join(missing)}'))
            return 1, f'partial: missing steps {missing}'
    log(dict(event='finish', kind=kind, status=status, note=note)); return 0, 'logged'

def health(day):
    rs = [r for r in runs() if r['at'][:10] == day]
    daily = [r for r in rs if r['kind'] == 'daily']
    fin = [r for r in daily if r['event'] == 'finish']
    agents = [r for r in rs if r['event'] == 'agent']
    steps = {r['name']: r['status'] for r in rs if r['event'] == 'step'}
    d = Path('research') / day
    git = subprocess.run('git fetch -q origin main && git diff --quiet origin/main -- research && echo ok', shell=True, capture_output=True, text=True)
    h = {
        'scheduled_job': 'see research/schedule.json (checked in-session with get_trigger)',
        'executed': 'ok' if any(r['event'] == 'start' for r in daily) else 'FAIL no daily start logged',
        'research': 'ok' if steps.get('research') == 'ok' else f'FAIL research step {steps.get("research", "not logged")}',
        'agents': (f'ok ({len(agents)} calls, {sum(1 for a in agents if a["status"] == "failed")} failed)' if agents and
                   not any(a['status'] == 'failed' for a in agents[-3:]) else 'FAIL no agent calls logged' if not agents else 'FAIL last agent calls failed'),
        'files_saved': 'ok' if (d / 'report.md').exists() and (d / 'sources.json').exists() else 'FAIL report.md or sources.json missing',
        'report': 'ok' if steps.get('report') == 'ok' else 'FAIL report step not ok',
        'github_sync': 'ok' if git.stdout.strip() == 'ok' else 'FAIL research/ differs from origin/main (not pushed)',
        'duplicates_prevented': f'ok ({sum(1 for r in rs if r["event"] == "duplicate")} refused)',
        'final_status': fin[-1]['status'] if fin else 'FAIL no finish logged',
    }
    if fin and fin[-1]['status'] in ('failed', 'partial'): h['final_status'] = f'FAIL {fin[-1]["status"]}: {fin[-1]["note"]}'
    d.mkdir(parents=True, exist_ok=True); (d / 'health.json').write_text(json.dumps(h, indent=1))
    return (1 if any(str(v).startswith('FAIL') for v in h.values()) else 0), h

COSTS = Path('research/costs.json')

PENDING = Path('research/pending.jsonl')

def pending(op, *a):
    rows = [json.loads(l) for l in PENDING.read_text().splitlines() if l.strip()] if PENDING.exists() else []
    if op == 'add':
        rows.append(dict(id=a[0], stage=a[1], role=a[2], input=a[3], status='open', at=now().isoformat(timespec='seconds')))
    elif op in ('done', 'fail'):
        for r in rows:
            if r['id'] == a[0] and r['status'] != 'done':
                r['status'] = 'done' if op == 'done' else 'open'; r['note'] = a[1] if len(a) > 1 else ''; r['updated'] = now().isoformat(timespec='seconds')
    PENDING.parent.mkdir(parents=True, exist_ok=True)
    PENDING.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows))
    return [r for r in rows if r['status'] == 'open']

def cost(day):
    a = [r for r in runs() if r['event'] == 'agent' and (day == 'all' or r['at'][:10] == day)]
    by = {}
    for r in a:
        x = by.setdefault(r.get('stage') or '?', dict(calls=0, tokens=0, failed=0, missing_tokens=0))
        x['calls'] += 1; x['tokens'] += r.get('tokens') or 0
        x['failed'] += r.get('status') == 'failed'; x['missing_tokens'] += r.get('tokens') is None and r.get('status') != 'failed'
    total = sum(x['tokens'] for x in by.values())
    models = {}
    for r in a: models[r.get('model') or 'unrecorded'] = models.get(r.get('model') or 'unrecorded', 0) + (r.get('tokens') or 0)
    io = [r for r in a if isinstance(r.get('in_tokens'), int) and isinstance(r.get('out_tokens'), int)]
    out = dict(day=day, calls=len(a), tokens=total, by_stage=by, by_model=models,
               input_output=dict(calls_with_split=len(io), input=sum(r['in_tokens'] for r in io), output=sum(r['out_tokens'] for r in io)) if io else 'not available (the Agent result reports one total per call)')
    reliable = not any(x['missing_tokens'] for x in by.values()) and set(models) != {'unrecorded'}
    rate = json.loads(COSTS.read_text()) if COSTS.exists() else {}
    if isinstance(rate.get('usd_per_mtok'), (int, float)) and rate.get('source'):
        out['approx_usd'] = round(total / 1e6 * rate['usd_per_mtok'], 2); out['rate'] = rate
        if not reliable: out['approx_usd_note'] = 'UNRELIABLE: some calls lack tokens or model; do not report as actual cost'
    elif rate: out['approx_usd'] = 'not reported: research/costs.json needs both "usd_per_mtok" and "source"' 
    else: out['approx_usd'] = 'not set: add research/costs.json {"usd_per_mtok": <rate>, "source": "<where the rate came from>"}'
    return out

def preflight():
    checks = {}
    try:
        p = Path('research/.write_test'); p.write_text('ok'); p.unlink(); checks['research_writable'] = 'ok'
    except Exception as e: checks['research_writable'] = f'FAIL {e}'
    try:
        s = importlib.util.spec_from_file_location('yt', HERE.parents[1] / 'yt-viral-tags/scripts/yt_search.py')
        yt = importlib.util.module_from_spec(s); s.loader.exec_module(yt)
        n = len(yt.search('relatable animation'))
        checks['youtube_search'] = f'ok ({n} results)' if n else 'FAIL 0 results'
    except Exception as e: checks['youtube_search'] = f'FAIL {e}'
    try:
        r = subprocess.run(['git', 'ls-remote', '--heads', 'origin'], capture_output=True, text=True, timeout=30)
        checks['git_remote'] = 'ok' if r.returncode == 0 else f'FAIL {r.stderr.strip()[:120]}'
    except Exception as e: checks['git_remote'] = f'FAIL {e}'
    bad = [k for k, v in checks.items() if v.startswith('FAIL')]
    log(dict(event='preflight', kind='daily', status='failed' if bad else 'ok', checks=checks))
    return (1 if bad else 0), checks

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'preflight':
        code, c = preflight(); print(json.dumps(c, indent=1)); sys.exit(code)
    if cmd == 'start':
        code, msg = start(sys.argv[2]); print(msg); sys.exit(code)
    if cmd == 'finish':
        code, msg = finish(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else ''); print(msg); sys.exit(code)
    if cmd == 'step':
        log(dict(event='step', kind='daily', name=sys.argv[2], status=sys.argv[3], note=sys.argv[4] if len(sys.argv) > 4 else '')); print('logged')
    if cmd == 'agent':
        t = sys.argv[4]; x = lambda i: sys.argv[i] if len(sys.argv) > i and sys.argv[i] != '-' else None
        n = lambda v: int(v) if v and v.isdigit() else None
        log(dict(event='agent', kind='daily', stage=sys.argv[2], role=sys.argv[3], tokens=int(t) if t.isdigit() else None,
                 status=sys.argv[5] if len(sys.argv) > 5 else 'ok', model=x(6), in_tokens=n(x(7)), out_tokens=n(x(8)))); print('logged')
    if cmd == 'pending':
        op = pending(sys.argv[2], *sys.argv[3:]); print(json.dumps(op, indent=1)); sys.exit(1 if sys.argv[2] == 'list' and op else 0)
    if cmd == 'health':
        code, h = health(sys.argv[2] if len(sys.argv) > 2 else now().date().isoformat()); print(json.dumps(h, indent=1)); sys.exit(code)
    if cmd == 'cost':
        print(json.dumps(cost(sys.argv[2] if len(sys.argv) > 2 else now().date().isoformat()), indent=1))
    if cmd == 'status':
        for r in runs()[-10:]: print(r)
