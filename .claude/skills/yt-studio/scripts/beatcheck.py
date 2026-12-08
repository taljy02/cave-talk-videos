#!/usr/bin/env python3
"""Mechanical checks on a beat sheet: hook size, continuity (names, quantities), reveal timeline, audio/pacing.

python3 beatcheck.py research/<day>/<slug>.beats.json  -> {errors, warnings}; exit 1 if any error

Beat sheet format (references/gates.md §3):
{"runtime": 21.5, "median_avd": 17,
 "hook_elements": [{"what": "...", "size_frac": 0.4, "on_screen_s": 1.5}],      # the thing the first 3 s depends on
 "cast": {"Bru": {"introduced_at": 0.4, "how": "label + VO"}},                  # every name spoken or written
 "beats": [{"t": 0.0, "end": 1.6, "shot": "who and what is in frame", "vo": "Narrator: ...", "text": "...", "shows": {"cave": 40},
            "sfx": [{"t": 1.9, "name": "clink", "under": false}], "clue": "weak|strong", "reveal": true,
            "static": false, "silence": "why the silence is intentional"}]}
"""
import sys, json, re

NUM = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve'.split())}
NUM.update(twenty=20, thirty=30, forty=40, fifty=50, sixty=60, hundred=100, thousand=1000)
WPS_MAX, VO_GAP_MAX, STATIC_MAX, SFX_CLEAR = 3.0, 3.0, 2.5, 0.15
HOOK_SIZE_MIN, HOOK_SECONDS_MIN, HOOK_WINDOW = 0.2, 1.0, 3.0
TEXT_MIN_S, TEXT_CPS = 1.0, 15      # on-screen text: >= 1 s and >= 15 characters per second of reading

def stem(w): return w.lower().rstrip('s') if len(w) > 3 else w.lower()

def quantities(s):
    """'Forty caves, 3 jobs' -> {'cave': 40, 'job': 3}"""
    out = {}
    for n, noun in re.findall(r'\b(\d+|' + '|'.join(NUM) + r')\s+([a-zA-Z]+)', s or '', re.I):
        out[stem(noun)] = int(n) if n.isdigit() else NUM[n.lower()]
    return out

def check(sheet):
    E, W = [], []
    beats = sorted(sheet.get('beats', []), key=lambda b: b['t'])
    cast = sheet.get('cast', {})
    runtime = sheet.get('runtime') or (beats[-1]['end'] if beats else 0)

    # hook: the opening must not hinge on something small or brief
    hook = sheet.get('hook_elements') or []
    if not hook: E.append('hook: no hook_elements declared (what must the viewer see in 0-3 s?)')
    for h in hook:
        if h.get('size_frac', 0) < HOOK_SIZE_MIN: E.append(f'hook: "{h.get("what")}" is {h.get("size_frac")} of frame (< {HOOK_SIZE_MIN}) - too small on a phone')
        if h.get('on_screen_s', 0) < HOOK_SECONDS_MIN: E.append(f'hook: "{h.get("what")}" on screen {h.get("on_screen_s")} s (< {HOOK_SECONDS_MIN} s) - too brief to notice')
    if beats and not any(b['t'] < 1.0 and (b.get('vo') or b.get('text')) for b in beats):
        W.append('hook: no spoken or written words in the first 1 s')

    # a character named in a hook element must be in every shot for the time that element claims to be on screen
    for h in hook:
        for name in cast:
            if name.lower() not in h.get('what', '').lower(): continue
            miss = [b['t'] for b in beats if b['t'] < h.get('on_screen_s', 0) and name.lower() not in b.get('shot', '').lower()]
            if miss: E.append(f'hook: "{name}" should be on screen 0-{h.get("on_screen_s")}s but no shot at {miss}s mentions him/her')

    # on-screen text must stay up long enough to read (consecutive beats with the same text count together)
    runs = []
    for b in beats:
        if b.get('text'):
            if runs and runs[-1][0] == b['text'] and abs(runs[-1][2] - b['t']) < 0.05: runs[-1][2] = b['end']
            else: runs.append([b['text'], b['t'], b['end']])
    for txt, a, z in runs:
        need = max(TEXT_MIN_S, len(txt) / TEXT_CPS)
        if z - a < need - 1e-9: E.append(f'text: "{txt}" on screen {z - a:.1f} s at {a}s (needs >= {need:.1f} s to read)')

    # speech must be sayable in its slot, have a speaker, and not just read the caption aloud
    for b in beats:
        if b.get('vo'):
            m = re.match(r'\s*([A-Za-z]+):', b['vo'])
            if not m or (m.group(1) not in cast and m.group(1).lower() != 'narrator'):
                E.append(f'{b["t"]}s: VO "{b["vo"]}" has no speaker - write "Narrator: ..." or "<cast name>: ..."')
            said = set(re.findall(r'[a-z0-9]+', re.sub(r'^\s*[A-Za-z]+:', '', b['vo']).lower()))
            shown_txt = set(re.findall(r'[a-z0-9]+', (b.get('text') or '').lower()))
            if said and shown_txt and said <= shown_txt | set(NUM) | {str(v) for v in NUM.values()}:
                W.append(f'{b["t"]}s: VO only repeats the on-screen text "{b["text"]}" - say something the picture does not')
            n, dur = len(re.sub(r'^\s*[A-Za-z]+:', '', b['vo']).split()), b['end'] - b['t']
            if dur <= 0 or n / dur > WPS_MAX: E.append(f'{b["t"]}s: "{b["vo"]}" = {n} words in {dur:.1f} s (> {WPS_MAX} words/s)')

    # continuity: names introduced before use, spoken/written numbers match what is drawn
    for name, info in cast.items():
        intro = info.get('introduced_at')
        uses = [b['t'] for b in beats if re.search(rf'\b{re.escape(name)}\b', (b.get('vo') or '') + ' ' + (b.get('text') or ''), re.I)]
        if intro is None and uses: E.append(f'continuity: {name} is never introduced (label or line) but is referred to at {uses}')
        elif uses and min(uses) < intro: E.append(f'continuity: {name} referred to at {min(uses)} s before being introduced at {intro} s')
    shown = {}
    for b in beats:
        for k, v in (b.get('shows') or {}).items(): shown.setdefault(stem(k), set()).add(v)
    for b in beats:
        for noun, n in quantities((b.get('vo') or '') + ' ' + (b.get('text') or '')).items():
            if noun not in shown: W.append(f'continuity: {b["t"]}s says {n} {noun}(s) but no beat declares what is shown')
            elif n not in shown[noun]: E.append(f'continuity: {b["t"]}s says {n} {noun}(s), screen shows {sorted(shown[noun])}')

    # reveal timeline: hidden until the reveal, fair in retrospect
    rv = [b for b in beats if b.get('reveal')]
    if rv:
        rt = rv[0]['t']
        before = [b for b in beats if b['t'] < rt and b.get('clue')]
        for b in before:
            if b['clue'] == 'strong': E.append(f'reveal: strong clue at {b["t"]}s gives the twist away before the reveal at {rt}s')
        if not before: W.append('reveal: no clue before the reveal - may feel random, not logical in retrospect')
        if sheet.get('median_avd') and rt > sheet['median_avd']: W.append(f'reveal at {rt}s is after the channel median AVD {sheet["median_avd"]}s - most viewers miss it')

    # audio & pacing
    vo = [(b['t'], b['end']) for b in beats if b.get('vo')]
    for (s0, e0), (s1, _) in zip(vo, vo[1:]):
        if s1 - e0 > VO_GAP_MAX:
            cover = [b for b in beats if b['t'] < s1 and b['end'] > e0 and b.get('silence')]
            if not cover: E.append(f'pacing: {s1 - e0:.1f} s with no voice ({e0}-{s1}s) and no intentional "silence" reason')
    for b in beats:
        if b.get('static') and b['end'] - b['t'] > STATIC_MAX and not b.get('silence'):
            W.append(f'pacing: static shot {b["t"]}-{b["end"]}s ({b["end"] - b["t"]:.1f} s) with no stated reason')
        for x in b.get('sfx') or []:
            for v in beats:
                if not v.get('vo') or x.get('under'): continue
                if abs(x['t'] - v['t']) < SFX_CLEAR:
                    W.append(f'audio: sfx "{x.get("name")}" at {x["t"]}s lands on VO onset {v["t"]}s - masks the word')
                elif v['t'] < x['t'] < v['end']:
                    W.append(f'audio: sfx "{x.get("name")}" at {x["t"]}s sits inside the line "{v["vo"]}" - move it to a gap or mark it "under": true (ducked)')
    for a, b in zip(beats, beats[1:]):
        if b['t'] - a['end'] > 0.05: E.append(f'timeline: picture gap {a["end"]}-{b["t"]}s')
    if beats and abs(beats[-1]['end'] - runtime) > 0.05: W.append(f'timeline: beats end at {beats[-1]["end"]}s, runtime {runtime}s')
    return dict(errors=E, warnings=W)

if __name__ == '__main__':
    r = check(json.load(open(sys.argv[1])))
    print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(1 if r['errors'] else 0)
