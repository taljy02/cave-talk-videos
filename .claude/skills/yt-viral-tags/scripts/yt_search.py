#!/usr/bin/env python3
"""Scrape YouTube search results (videos + Shorts) for each query.
Usage: python3 yt_search.py [--since today|week|month] "query one" ...  -> JSON lines {query,id,short,views,title,age_days,channel}"""
import sys, re, json, time, urllib.parse, subprocess

SINCE = {'today': 'EgIIAg%3D%3D', 'week': 'EgIIAw%3D%3D', 'month': 'EgIIBA%3D%3D'}   # YouTube upload-date filters
UNIT = {'minute': 1 / 1440, 'min': 1 / 1440, 'hour': 1 / 24, 'h': 1 / 24, 'day': 1, 'd': 1, 'week': 7, 'w': 7,
        'month': 30.4, 'mo': 30.4, 'year': 365, 'y': 365}

def age_days(txt):
    """'3 weeks ago' / '7mo ago' / 'Streamed 2 days ago' -> days (float), None if unknown."""
    m = re.search(r'(\d+)\s*(minute|min|hour|h|day|d|week|w|month|mo|year|y)s?\s+ago', txt or '')
    return round(int(m.group(1)) * UNIT[m.group(2)], 3) if m else None

def views(txt):
    m = re.search(r'([\d.,]+)\s*(thousand|million|billion|K|M|B)?\s*views', txt, re.I)
    if not m: return 0
    n = float(m.group(1).replace(',', ''))
    mult = {'thousand': 1e3, 'k': 1e3, 'million': 1e6, 'm': 1e6, 'billion': 1e9, 'b': 1e9}
    return int(n * mult.get((m.group(2) or '').lower(), 1))

def fetch(url, tries=3):
    """GET with retry/backoff; raises RuntimeError so callers can report the failure instead of faking data."""
    err = ''
    for i in range(tries):
        r = subprocess.run(['curl', '-s', '--max-time', '20', '-w', '\n%{http_code}', '-H', 'Accept-Language: en', '-A', 'Mozilla/5.0', url],
                           capture_output=True, text=True)
        body, _, code = r.stdout.rpartition('\n')
        if r.returncode == 0 and code == '200': return body
        err = f'curl={r.returncode} http={code}'
        time.sleep(2 ** i)
    raise RuntimeError(f'fetch failed after {tries} tries ({err}): {url}')

def search(q, since=None):
    url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(q) + ('&sp=' + SINCE[since] if since else '')
    h = fetch(url)
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', h)
    if not m: raise RuntimeError(f'no ytInitialData in page (layout change or consent wall): {q}')
    out = []
    def walk(o):
        if isinstance(o, dict):
            if 'videoRenderer' in o:
                v = o['videoRenderer']
                t = ''.join(r['text'] for r in v['title']['runs'])
                out.append(dict(id=v['videoId'], short=False, title=t,
                                views=views(v.get('viewCountText', {}).get('simpleText', '')),
                                age_days=age_days(v.get('publishedTimeText', {}).get('simpleText', '')),
                                channel=v.get('ownerText', {}).get('runs', [{}])[0].get('text', ''),
                                channel_url=next(iter(re.findall(r'"(?:canonicalBaseUrl|url)": "(/@[^"/]+|/channel/[^"/]+)"', json.dumps(v.get('ownerText', {})))), '')))
            if 'shortsLockupViewModel' in o:
                v = o['shortsLockupViewModel']
                vid = v.get('onTap', {}).get('innertubeCommand', {}).get('reelWatchEndpoint', {}).get('videoId', '')
                a = v.get('accessibilityText', '')
                out.append(dict(id=vid, short=True, title=a.rsplit(', ', 3)[0] if a.count(', ') >= 2 else a, views=views(a),
                                age_days=age_days(a), channel=''))
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(json.loads(m.group(1)))
    return out

if __name__ == '__main__':
    assert views('7.4 million views') == 7_400_000 and views('25,475,916 views') == 25_475_916
    assert age_days('3 weeks ago') == 21 and age_days('7mo ago') == 212.8 and age_days('no date') is None
    args, since = sys.argv[1:], None
    if args[:1] == ['--since']: since, args = args[1], args[2:]
    seen = set()
    for q in args:
        for r in sorted(search(q, since), key=lambda r: -r['views']):
            if r['id'] and r['id'] not in seen:
                seen.add(r['id']); print(json.dumps(dict(query=q, **r), ensure_ascii=False))
