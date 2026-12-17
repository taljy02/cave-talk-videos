"""Builds hf/index.html (1080x1920, 30 fps) for "The Backyard Bird Feeder Escalation" from script.json + words.json (owner's script, 2026-12-17).
v3 = owner's production blueprint (blueprint.md): 60 s, a turn every 8 s, four 2 s cuts per turn; each line split at its commas onto its cuts.
Labels sit on the physical object (anchored in 3D, see scenes.js ANCH). Captions one word at a time. --half writes hf/animatic.html (540x960)."""
import json, re, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent
HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); WD = json.loads((HERE / "words.json").read_text())
TURN, LAST, END_LEN = 8.0, 56.0, 4.0  # owner's blueprint (v3): a turn every 8 s, the punchline at 0:56, 60 s in all
LABEL_SHOT = {"t1": 0, "t2": 0, "t3": 1, "t4": 0, "t5": 1, "t6": 2, "t7": 1}  # which of the turn's four 2 s cuts carries the badge (blueprint)

def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
lines, words, turns = [], [], []
for ti, tr in enumerate(S["turns"]):
    a0 = LAST if tr["id"] == "end" else ti * TURN; b0 = a0 + (END_LEN if tr["id"] == "end" else TURN)
    f = HERE / f"hf/assets/audio/{tr['id']}.wav"; d = dur(f); ws, toks = WD[tr["id"]], tr["line"].split()
    if len(toks) == len(ws): ws = [[x, y, tok] for (x, y, _), tok in zip(ws, toks)]
    elif 0 < len(toks) - len(ws) <= 2:  # whisper merged the first short words ("To stop" -> "stop"): script words, the extras joined onto the first
        n = len(toks) - len(ws); tk = [" ".join(toks[:n + 1])] + toks[n + 1:]; ws = [[x, y, w] for (x, y, _), w in zip(ws, tk)]
    # split the line at its commas; each part starts at its blueprint beat ("at"), never before the previous part ends + 0.2 s
    cuts = [0.0] + [round((ws[i][1] + ws[i + 1][0]) / 2, 3) for i in range(len(ws) - 1) if ws[i][2].endswith(",")] + [d]
    assert len(cuts) - 1 == len(tr["at"]), (tr["id"], len(cuts) - 1, tr["at"])
    last_end = a0
    for j in range(len(cuts) - 1):
        x0, x1 = cuts[j], cuts[j + 1]; st = round(max(a0 + tr["at"][j], last_end + 0.2 if j else 0), 3); seg = f"{tr['id']}_{j}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-af", f"atrim={x0}:{x1},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, x1 - x0 - 0.04)}:d=0.04", str(HERE / "hf/assets/audio" / seg)], check=True)
        lines.append({"id": f"{tr['id']}_{j}", "start": st, "dur": round(x1 - x0, 3), "file": seg, "text": " ".join(w for x, y, w in ws if x0 <= x < x1)})
        for x, y, w in ws:
            if x0 <= x < x1: words.append([round(st + x - x0, 3), round(st + y - x0, 3), w, tr["id"]])
        last_end = st + x1 - x0
    assert last_end <= b0 + 0.01, (tr["id"], last_end, b0)
    t = b0; turns.append({"id": tr["id"], "a": a0, "b": b0, "vo": round(last_end, 3), "label": tr["label"]})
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
    q = 2.0; i = LABEL_SHOT[tr["id"]]; a, b = tr["a"] + i * q + 0.12, tr["a"] + (i + 1) * q - 0.02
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
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: saturate(1.08) contrast(1.06); }}
      #cap {{ position: absolute; left: 40px; right: 40px; top: 1260px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
      #brand {{ position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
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
