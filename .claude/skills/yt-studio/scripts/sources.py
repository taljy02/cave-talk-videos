#!/usr/bin/env python3
"""Research sources with fallbacks, a per-day cache and data labels. Never invents a number: anything a source
can't give is returned as label "missing".

python3 sources.py status [day]                -> probe every source, write research/<day>/sources.json
python3 sources.py search "q" [day]            -> cached YouTube search (re-uses today's result; logs to searches.jsonl)
python3 sources.py channel /@handle [day]      -> the channel's latest videos + Shorts (views/age as YouTube displays them)
python3 sources.py baseline <video_id> [day]   -> that video vs its own channel's other videos (same format)

Labels (gates.md §15):
  verified  - read from a source today (YouTube's displayed views are rounded, e.g. "23K"; ages like "1 year ago")
  estimated - computed from verified numbers (velocity, ratio vs channel median)
  inferred  - a judgement from patterns (trend stage, "format drives it")
  missing   - no source available today; say so, never fill it in
"""
import sys, re, json, hashlib, datetime, statistics, importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
s = importlib.util.spec_from_file_location('yt', HERE.parents[1] / 'yt-viral-tags/scripts/yt_search.py')
yt = importlib.util.module_from_spec(s); s.loader.exec_module(yt)

def today(): return datetime.date.today().isoformat()
def day_dir(day): p = Path('research') / day; p.mkdir(parents=True, exist_ok=True); return p

def cached(day, key, fn):
    """Run fn once per day per key; later calls (same run or a retry) read the cache instead of re-fetching."""
    c = day_dir(day) / 'cache'; c.mkdir(exist_ok=True)
    f = c / (hashlib.sha1(key.encode()).hexdigest()[:16] + '.json')
    if f.exists(): return json.loads(f.read_text())
    out = fn(); f.write_text(json.dumps(out, ensure_ascii=False)); return out

def search(q, day):
    rows = cached(day, 'search:' + q, lambda: [dict(query=q, **r) for r in yt.search(q)])
    log = day_dir(day) / 'searches.jsonl'
    have = set(log.read_text().splitlines()) if log.exists() else set()
    with log.open('a') as f:
        for r in rows:
            line = json.dumps(r, ensure_ascii=False)
            if line not in have: f.write(line + '\n')
    return rows

def _walk(o, key):
    if isinstance(o, dict):
        if key in o: yield o[key]
        for x in o.values(): yield from _walk(x, key)
    elif isinstance(o, list):
        for x in o: yield from _walk(x, key)

def _tab(url):
    h = yt.fetch('https://www.youtube.com' + url)
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', h)
    if not m: raise RuntimeError('no ytInitialData on ' + url)
    d, out = json.loads(m.group(1)), []
    for v in _walk(d, 'lockupViewModel'):
        parts = [p.get('accessibilityLabel') or p.get('text', {}).get('content', '')
                 for p in _walk(v.get('metadata', {}), 'metadataParts') for p in p]
        txt = ' '.join(parts)
        out.append(dict(id=v.get('contentId'), short=False, title=next(_walk(v.get('metadata', {}), 'title'), {}).get('content', ''),
                        views=yt.views(txt), age_days=yt.age_days(txt)))
    for v in _walk(d, 'shortsLockupViewModel'):
        a = v.get('accessibilityText', '')
        vid = v.get('onTap', {}).get('innertubeCommand', {}).get('reelWatchEndpoint', {}).get('videoId', '')
        out.append(dict(id=vid, short=True, title=a.rsplit(', ', 2)[0], views=yt.views(a), age_days=yt.age_days(a)))
    return list({r['id']: r for r in out if r['id']}.values())   # the page repeats items

def channel(url, day):
    url = url.rstrip('/')
    def get():
        rows, errors = [], []
        for tab in ('/videos', '/shorts'):
            try: rows += _tab(url + tab)
            except Exception as e: errors.append(f'{tab}: {e}')
        return dict(channel=url, videos=rows, errors=errors, label='verified', fetched=today())
    return cached(day, 'channel:' + url, get)

def baseline(vid, day, rows=None):
    """Compare one video with the median of its channel's OTHER videos of the same format (displayed views)."""
    rows = rows if rows is not None else [json.loads(l) for p in Path('research').glob('*/searches.jsonl') for l in p.read_text().splitlines() if l.strip()]
    v = next((r for r in reversed(rows) if r.get('id') == vid and r.get('channel_url')), None) or next((r for r in rows if r.get('id') == vid), None)
    if not v: return dict(id=vid, label='missing', reason='video not in any logged search; run sources.py search on its title')
    if not v.get('channel_url'): return dict(id=vid, views=v['views'], label='missing', reason='channel URL not in the search row (Shorts rows carry none) — find it once and run `channel` on it')
    ch = channel(v['channel_url'], day)
    peers = [r['views'] for r in ch['videos'] if r['id'] != vid and r['short'] == bool(v.get('short')) and r['views']]
    if len(peers) < 5: return dict(id=vid, views=v['views'], channel=v['channel_url'], label='missing', reason=f'only {len(peers)} comparable channel videos')
    med = statistics.median(peers)
    return dict(id=vid, url=f'https://www.youtube.com/watch?v={vid}', title=v.get('title'), views=v['views'], views_label='verified (rounded as displayed)',
                age_days=v.get('age_days'), age_label='verified (rounded by YouTube)', channel=v['channel_url'], channel_sample=len(peers),
                channel_median=med, ratio=round(v['views'] / med, 1), ratio_label='estimated (vs last ~30 uploads shown on the channel page)')

PROBES = {
    'youtube_search': lambda: len(yt.search('relatable animation')) > 0,
    'youtube_channel_pages': lambda: len(_tab('/@YouTube/videos')) > 0,
    'youtube_watch_pages': lambda: 'viewCount' in yt.fetch('https://www.youtube.com/watch?v=jNQXAC9IVRw', tries=1),
    'youtube_trending_page': lambda: 'videoRenderer' in yt.fetch('https://www.youtube.com/feed/trending', tries=1),
}
NOT_PROBED = {   # need something this script can't supply
    'youtube_data_api': 'missing: needs an API key (request_credential) and googleapis.com allowed in the environment',
    'google_trends': 'missing: trends.google.com not allowed by the environment network policy',
    'reddit_discussions': 'missing: reddit.com not allowed by the environment network policy',
    'vidiq': 'check in-session with vidiq_balance (MCP; absent in scheduled sessions without connectors)',
    'youtube_analytics_own_channel': 'only via vidIQ channel_analytics when the account is authorised',
}

def status(day):
    out = {}
    for k, f in PROBES.items():
        try: out[k] = 'ok' if f() else 'unavailable'
        except Exception as e: out[k] = f'unavailable ({str(e)[:80]})'
    out.update(NOT_PROBED)
    (day_dir(day) / 'sources.json').write_text(json.dumps(dict(day=day, sources=out), indent=1))
    return out

if __name__ == '__main__':
    cmd, arg = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
    day = (sys.argv[3] if len(sys.argv) > 3 else None) or (arg if cmd == 'status' and arg else today())
    if cmd == 'status': print(json.dumps(status(day), indent=1))
    elif cmd == 'search':
        for r in search(arg, day): print(json.dumps(r, ensure_ascii=False))
    elif cmd == 'channel': print(json.dumps(channel(arg, day), indent=1, ensure_ascii=False))
    elif cmd == 'baseline': print(json.dumps(baseline(arg, day), indent=1, ensure_ascii=False))
