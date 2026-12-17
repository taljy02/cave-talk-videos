"""Builds hf/index.html (1080x1920, 30 fps) for "The Backyard Bird Feeder Escalation" from script.json + words.json (owner's script, 2026-12-17).
v4 = owner's condensed shot list: six beats, each its line plus a breath, cut into fast shots (SHOTS).
Labels sit on the physical object (anchored in 3D, see scenes.js ANCH). Captions one word at a time. --half writes hf/animatic.html (540x960)."""
import json, re, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent
HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); WD = json.loads((HERE / "words.json").read_text())
# v4 (owner 2026-12-17, condensed high-velocity shot list): no fixed grid. Each beat lasts as long as its line plus a short breath,
# so there is no dead air; the beat is cut into fast shots (scenes.js case ids, weights = share of the beat; third value = world state id)
LEAD, BREATH, END_TAIL = 0.12, 0.22, 1.6
SHOTS = {"b1": [[1, 2], [2, 2], [4, 1.2], [3, 1.2]],
         "b2": [[5, 2], [6, 2], [7, 1.2], [8, 1.2]],
         "b3": [[9, 1.5], [10, 2], [11, 1.5], [12, 1.3]],
         "b4": [[13, 1.6], [14, 1.4], [15, 1.2], [16, 1.6], [32, 1.4, 16], [31, 1.4, 16]],
         "b5": [[18, 1.6], [19, 1.2], [20, 1.8], [21, 1.2], [22, 1.6], [23, 1.8], [24, 1.2]],
         "b6": [[25, 1.1], [26, 1.6], [27, 1.1], [28, 2.4], [29, 1.4], [30, 2.2]]}
BADGE = {1: 0, 5: 0, 10: 0, 13: 0, 18: 0, 23: 0, 26: 0}  # shots that carry their beat's badge (LOW BATTERY rides on 23)
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
lines, words, turns, shots = [], [], [], []; t = 0.0
for ti, tr in enumerate(S["turns"]):
    f = HERE / f"hf/assets/audio/{tr['id']}.wav"; d = dur(f); ws, toks = WD[tr["id"]], tr["line"].split()
    if len(toks) == len(ws): ws = [[x, y, tok] for (x, y, _), tok in zip(ws, toks)]
    elif 0 < len(toks) - len(ws) <= 2:  # whisper merged the first short words ("To stop" -> "stop"): script words, the extras joined onto the first
        n = len(toks) - len(ws); tk = [" ".join(toks[:n + 1])] + toks[n + 1:]; ws = [[x, y, w] for (x, y, _), w in zip(ws, tk)]
    a0 = t; st = round(a0 + (LEAD if ti == 0 else 0.04), 3); last = ti == len(S["turns"]) - 1
    b0 = round(st + d + (END_TAIL if last else BREATH), 3)
    lines.append({"id": tr["id"], "start": st, "dur": round(d, 3), "file": f"{tr['id']}.wav", "text": tr["line"]})
    for x, y, w in ws: words.append([round(st + x, 3), round(st + y, 3), w, tr["id"]])
    sh = SHOTS[tr["id"]]; W = sum(x[1] for x in sh); c = a0
    for x in sh:
        e = round(c + (b0 - a0) * x[1] / W, 3); shots.append([x[0], round(c, 3), e, x[2] if len(x) > 2 else x[0], ti]); c = e
    shots[-1][2] = b0; t = b0
    turns.append({"id": tr["id"], "a": a0, "b": b0, "vo": round(st + d, 3), "label": tr["label"]})
END = round(t, 2)
norm = lambda w: re.sub(r"[^\w']", "", w).lower()
K = {}
for a, b, w, s in words: K.setdefault(f"{s}.{norm(w)}", a)  # first time each word is said in each turn, e.g. K["t3.jumps"]
caps = []
for i, (a, b, w, s) in enumerate(words):
    nxt = words[i + 1][0] if i + 1 < len(words) else END; caps.append([a, round(min(nxt, b + 0.6), 3), re.sub(r"[.,…]+$", "", w)])
timing = {"end": END, "turns": turns, "k": K, "shots": shots}
(HERE / "timing.json").write_text(json.dumps({**timing, "words": words}, indent=1))
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(l['start'])} --> {ts(l['start'] + l['dur'])}\n{l['text']}\n" for i, l in enumerate(lines)))

SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
tags = []
for c, a, b, wn, ti in shots:
    if c not in BADGE: continue
    lab = "LOW BATTERY" if c == 23 else turns[ti]["label"]; a, b = a + 0.08, b - 0.02
    tags.append(f'        <div class="tag clip" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-track-index="6"><i></i><span>{lab}</span></div>')
tags = "\n".join(tags)
voices = "\n".join(f'      <audio id="vo{i}" class="clip" data-start="{l["start"]}" data-duration="{l["dur"]}" data-track-index="8" src="assets/audio/{l["file"]}"></audio>' for i, l in enumerate(lines))
html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={Wd}, height={Ht}" />
    <script type="importmap">{{ "imports": {{ "three": "./assets/three.module.min.js" }} }}</script>
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {{ --ink: #14181f; --font: "Inter Display", "Inter", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {Wd}px; height: {Ht}px; overflow: hidden; background: #bfe0ff; }}
      #root {{ position: relative; width: {Wd}px; height: {Ht}px; overflow: hidden; }}
      #scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({SCALE}); transform-origin: 0 0; }}
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: saturate(1.08) contrast(1.06); }}
      #cap {{ position: absolute; left: 40px; right: 40px; top: 1260px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
      #brand {{ position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
      #vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,14,0,0.55) 100%); opacity: 0; pointer-events: none; }}
      #flash {{ position: absolute; inset: 0; background: #fff8e8; opacity: 0; pointer-events: none; }}
      .tag {{ position: absolute; left: 540px; top: 400px; width: 0; height: 0; font-family: var(--font); font-weight: 900; }}
      .tag i {{ display: none; }}
      .tag span {{ position: absolute; left: 50%; bottom: 0; transform: translateX(-50%) rotate(-2deg); white-space: nowrap; font-size: 64px; letter-spacing: 3px; color: #fff; background: #e0322f; border: 8px solid #fff; border-radius: 16px; padding: 8px 28px; box-shadow: 0 10px 18px rgba(0,0,0,0.35), 0 0 0 4px #9c1c1a; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <div id="scale">
{tags}
        <div id="vig" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div>
        <div id="flash" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div>
        <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
      </div>
{voices}
    </div>
    <script>
      window.TIMING = {json.dumps(timing)};
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const CAPS = {json.dumps(caps)};
      const capEl = document.getElementById("cap"); let last = null; const clock = {{ t: 0 }};
      tl.to(clock, {{ t: {END}, duration: {END}, ease: "none", onUpdate: () => {{
        const t = clock.t, c = CAPS.find((x) => t >= x[0] && t < x[1]);
        if (c !== last) {{ capEl.textContent = c ? c[2] : ""; last = c; const w = capEl.scrollWidth; capEl.dataset.fit = w > 1000 ? 1000 / w : 1; }}
        const k = c ? Math.min(1, (t - c[0]) / 0.08) : 1; capEl.style.transform = `scale(${{(1.08 - 0.08 * k) * capEl.dataset.fit}})`;
      }} }}, 0);
      document.querySelectorAll(".tag").forEach((el) => {{ const a = parseFloat(el.dataset.start), b = a + parseFloat(el.dataset.duration);
        tl.from(el.querySelector("span"), {{ scale: 0.4, opacity: 0, duration: 0.32, ease: "back.out(2.5)" }}, a); tl.to(el, {{ opacity: 0, duration: 0.2 }}, b - 0.2); }});
      const B = window.TIMING.turns; tl.fromTo("#vig", {{ opacity: 0 }}, {{ opacity: 0.45, duration: 1.0 }}, B[3].a); tl.to("#vig", {{ opacity: 1, duration: 1.2 }}, B[5].a);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="./assets/scenes.js"></script>
  </body>
</html>
"""
(HERE / ("hf/animatic.html" if HALF else "hf/index.html")).write_text(html)
print("END", END, "lines", len(lines), "caps", len(caps))
for tr in turns: print(tr["id"], tr["a"], "->", tr["b"], "vo ends", tr["vo"])
print(len(shots), "shots", [round(b - a, 2) for c, a, b, w, i in shots])
