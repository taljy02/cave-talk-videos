#!/usr/bin/env python3
"""Run log for the scheduled workflow: preflight checks, duplicate-run prevention, success/failure record.

python3 runlog.py preflight                 -> checks research/ is writable, YouTube search works, git remote reachable;
                                               logs a failed run and exits 1 if any check fails
python3 runlog.py start daily|weekly        -> exit 3 if that run already finished today or is still in progress (< 3 h)
python3 runlog.py finish daily|weekly ok|no_script|failed "note"
python3 runlog.py status                    -> last 10 runs
Log: research/runs.jsonl (committed with research/).
"""
import sys, json, datetime, subprocess, importlib.util
from pathlib import Path

LOG = Path('research/runs.jsonl')
HERE = Path(__file__).resolve().parent
STALE_H = 3

def now(): return datetime.datetime.now(datetime.timezone.utc)
def runs(): return [json.loads(l) for l in LOG.read_text().splitlines() if l.strip()] if LOG.exists() else []
def log(e):
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open('a') as f: f.write(json.dumps(dict(e, at=now().isoformat(timespec='seconds')), ensure_ascii=False) + '\n')

def start(kind):
    today = now().date().isoformat()
    mine = [r for r in runs() if r['kind'] == kind and r['at'][:10] == today]
    if any(r['event'] == 'finish' and r['status'] in ('ok', 'no_script') for r in mine): return 3, f'duplicate: {kind} run already finished today'
    open_ = [r for r in mine if r['event'] == 'start']
    if len(open_) > len([r for r in mine if r['event'] == 'finish']):
        age = (now() - datetime.datetime.fromisoformat(open_[-1]['at'])).total_seconds() / 3600
        if age < STALE_H: return 3, f'duplicate: {kind} run in progress since {open_[-1]["at"]}'
    log(dict(event='start', kind=kind)); return 0, f'{kind} run started'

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
        log(dict(event='finish', kind=sys.argv[2], status=sys.argv[3], note=sys.argv[4] if len(sys.argv) > 4 else ''))
        print('logged'); sys.exit(0)
    if cmd == 'status':
        for r in runs()[-10:]: print(r)
