#!/usr/bin/env python3
"""Scrape YouTube search results (videos + Shorts) for each query.
Usage: python3 yt_search.py "query one" "query two" ...  -> JSON lines {query,id,short,views,title}"""
import sys, re, json, urllib.parse, subprocess

def views(txt):
    m = re.search(r'([\d.,]+)\s*(thousand|million|billion|K|M|B)?\s*views', txt, re.I)
    if not m: return 0
    n = float(m.group(1).replace(',', ''))
    mult = {'thousand': 1e3, 'k': 1e3, 'million': 1e6, 'm': 1e6, 'billion': 1e9, 'b': 1e9}
    return int(n * mult.get((m.group(2) or '').lower(), 1))

def search(q):
    url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(q)
    h = subprocess.run(['curl', '-s', '-H', 'Accept-Language: en', '-A', 'Mozilla/5.0', url],
                       capture_output=True, text=True).stdout
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', h)
    if not m: return []
    out = []
    def walk(o):
        if isinstance(o, dict):
            if 'videoRenderer' in o:
                v = o['videoRenderer']
                t = ''.join(r['text'] for r in v['title']['runs'])
                out.append(dict(id=v['videoId'], short=False, title=t,
                                views=views(v.get('viewCountText', {}).get('simpleText', ''))))
            if 'shortsLockupViewModel' in o:
                v = o['shortsLockupViewModel']
                vid = v.get('onTap', {}).get('innertubeCommand', {}).get('reelWatchEndpoint', {}).get('videoId', '')
                a = v.get('accessibilityText', '')
                out.append(dict(id=vid, short=True, title=a.split(', ')[0] if ', ' in a else a, views=views(a)))
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(json.loads(m.group(1)))
    return out

if __name__ == '__main__':
    assert views('7.4 million views') == 7_400_000 and views('25,475,916 views') == 25_475_916
    seen = set()
    for q in sys.argv[1:]:
        for r in sorted(search(q), key=lambda r: -r['views']):
            if r['id'] and r['id'] not in seen:
                seen.add(r['id']); print(json.dumps(dict(query=q, **r), ensure_ascii=False))
