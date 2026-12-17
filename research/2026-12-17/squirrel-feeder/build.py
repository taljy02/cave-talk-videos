"""Builds hf/index.html (1080x1920, 30 fps) for "The Backyard Bird Feeder Escalation" from script.json + words.json (owner's script, 2026-12-17).
Each turn = one narrator line + a short silent beat where the gag lands (the owner's "short pause after each sentence"); four shots per turn.
Labels sit on the physical object (anchored in 3D, see scenes.js ANCH). Captions one word at a time. --half writes hf/animatic.html (540x960)."""
import json, re, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent
HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); WD = json.loads((HERE / "words.json").read_text())
LEAD, BEAT, MIN_TURN, TAIL = 0.05, 1.8, 7.4, 2.8
LABEL_SHOT = {"t1": 0, "t2": 0, "t3": 3, "t4": 0, "t5": 1, "t6": 2, "t7": 0}  # which of the turn's four shots shows the label

def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
t = LEAD; lines, words, turns = [], [], []
for tr in S["turns"]:
    f = HERE / f"hf/assets/audio/{tr['id']}.wav"; d = dur(f); a = round(t, 3)
    lines.append({"id": tr["id"], "start": a, "dur": round(d, 3), "file": f.name, "text": tr["line"]})
    ws, toks = WD[tr["id"]], tr["line"].split()
    if len(toks) == len(ws): ws = [[x, y, tok] for (x, y, _), tok in zip(ws, toks)]  # script spelling for captions when the counts match
    for x, y, w in ws: words.append([round(a + x, 3), round(a + y, 3), w, tr["id"]])
    t = a + (d + TAIL if tr["id"] == "end" else max(MIN_TURN, d + BEAT))
    turns.append({"id": tr["id"], "a": a, "b": round(t, 3), "vo": round(a + d, 3), "label": tr["label"]})
END = round(t, 2)
norm = lambda w: re.sub(r"[^\w']", "", w).lower()
K = {}
for a, b, w, s in words: K.setdefault(f"{s}.{norm(w)}", a)  # first time each word is said in each turn, e.g. K["t3.jumps"]
caps = []
for i, (a, b, w, s) in enumerate(words):
    nxt = words[i + 1][0] if i + 1 < len(words) else END; caps.append([a, round(min(nxt, b + 0.6), 3), re.sub(r"[.,…]+$", "", w)])
timing = {"end": END, "turns": turns, "k": K}
(HERE / "timing.json").write_text(json.dumps({**timing, "words": words}, indent=1))
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(l['start'])} --> {ts(l['start'] + l['dur'])}\n{l['text']}\n" for i, l in enumerate(lines)))

SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
tags = []
for tr in turns:
    if not tr["label"]: continue
    q = (tr["b"] - tr["a"]) / 4; i = LABEL_SHOT[tr["id"]]; a, b = tr["a"] + i * q + 0.15, tr["a"] + (i + 1) * q - 0.05
    tags.append(f'        <div class="tag clip" data-anchor="{tr["id"]}" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-track-index="6"><i></i><span>{tr["label"]}</span></div>')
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
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: contrast(1.04); }}
      #cap {{ position: absolute; left: 40px; right: 40px; top: 1260px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
      #brand {{ position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
      .tag {{ position: absolute; left: 540px; top: 700px; width: 0; height: 0; font-family: var(--font); font-weight: 900; }}
      .tag i {{ position: absolute; left: -10px; top: -10px; width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 5px solid var(--ink); }}
      .tag span {{ position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); white-space: nowrap; font-size: 52px; letter-spacing: 2px; color: #fff; background: #e5484d; border: 6px solid var(--ink); border-radius: 14px; padding: 6px 20px; box-shadow: 0 7px 0 var(--ink); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <div id="scale">
{tags}
        <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
        <div id="brand" class="clip" data-start="{END - 1.7:.3f}" data-duration="1.7" data-track-index="7"><div class="pill"><span class="rock"></span>StickmanETalk</div></div>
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
        tl.from(el.querySelector("span"), {{ y: 20, opacity: 0, duration: 0.3, ease: "back.out(2)" }}, a); tl.to(el, {{ opacity: 0, duration: 0.2 }}, b - 0.2); }});
      tl.from("#brand .pill", {{ y: 80, opacity: 0, duration: 0.45, ease: "back.out(2)" }}, {END - 1.7:.3f});
      tl.from("#brand .rock", {{ rotation: -200, scale: 0.3, duration: 0.55, ease: "back.out(2)" }}, {END - 1.6:.3f});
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
