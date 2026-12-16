"""Builds hf/index.html (1080x1920, 30 fps) for "They Called It Impossible" (Antikythera story cut) from script.json + words.json.
Story Shorts standard (research/reference/production-standard.md): captions one word at a time, centred, white; no title cards; in-world year chips;
places change by cross-dissolve (done in scenes.js). --half writes a 540x960 animatic page (hf/animatic.html)."""
import json, re, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent
HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); WD = json.loads((HERE / "words.json").read_text())
LEAD, SGAP, LGAP, TAIL = 0.05, 0.14, 0.06, 1.9

def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
t = LEAD; lines = []; words = []; K = {}
for si, sc in enumerate(S["scenes"]):
    if si: t += SGAP
    K[sc["id"]] = round(t, 3)
    for i, text in enumerate(sc["lines"]):
        if i: t += LGAP
        name = f"{sc['id']}_{i + 1}"; f = HERE / f"hf/assets/audio/{name}.wav"; d = dur(f); K[name] = round(t, 3)
        lines.append({"scene": sc["id"], "start": round(t, 3), "dur": round(d, 3), "file": f.name, "text": text})
        ws = WD[name]; toks = text.split()
        if len(toks) == len(ws): ws = [[a, b, tok] for (a, b, _), tok in zip(ws, toks)]  # script spelling for captions when the counts match
        for a, b, w in ws: words.append([round(t + a, 3), round(t + b, 3), w, sc["id"]])
        t += d
    K[sc["id"] + ".end"] = round(t, 3)
END = round(t + TAIL, 2)
norm = lambda w: re.sub(r"[^\w']", "", w).lower()
def W(sid, word):
    for a, b, w, s in words:
        if s == sid and norm(w) in word.split("|"): return a
    return None
for s, w in [("hook", "and"), ("hook", "gears"), ("boat", "statues"), ("boat", "lump"), ("crack", "cracked"), ("crack", "archaeologist"), ("crack", "gear"), ("laugh", "gears|years"), ("laugh", "impossible"), ("laugh", "fallen"),
             ("scan", "xrays|x"), ("scan", "2005"), ("scan", "letters"), ("scan", "manual"), ("sky", "turn"), ("sky", "sun"), ("sky", "eclipses"), ("bike", "turn"), ("bike", "back"), ("bike", "two"), ("bike", "handle"), ("bike", "whole"),
             ("end", "turns"), ("end", "impossible"), ("end", "just")]:
    v = W(s, w)
    if v is not None: K[f"{s}.{w.split('|')[0]}"] = v
K["end"] = K["end"]; K["fin"] = END
# captions: one word at a time, held until the next word (at most 0.6 s past its end)
caps = []
for i, (a, b, w, s) in enumerate(words):
    nxt = words[i + 1][0] if i + 1 < len(words) else END; caps.append([a, round(min(nxt, b + 0.6), 3), re.sub(r"[.,…]+$", "", w).replace("...", "")])
timing = {"end": END, "k": K}
(HERE / "timing.json").write_text(json.dumps({**timing, "words": words}, indent=1))
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(l['start'])} --> {ts(l['start'] + l['dur'])}\n{l['text']}\n" for i, l in enumerate(lines)))

SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
def tag(anchor, text, a, b): return f'        <div class="tag clip" data-anchor="{anchor}" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-track-index="6"><i></i><span>{text}</span></div>'
k = K.get
tags = "\n".join([
    tag("boat", "ANTIKYTHERA, 1901", K["boat"] + 0.7, k("boat.statues", K["boat"] + 4) - 0.3),
    tag("frag", "ATHENS, 1902", K["crack"] + 0.4, k("crack.archaeologist", K["crack"] + 1.5) - 0.1),
    tag("museum", "NATIONAL ARCHAEOLOGICAL MUSEUM", K["shelf"] + 0.5, K["shelf.end"] - 0.1),
    tag("xray", "1971: X-RAYS", k("scan.xrays", K["scan"] + 0.6) + 0.1, k("scan.2005", K["scan"] + 2) - 0.05),
    tag("ct", "2005: CT SCANS", k("scan.2005", K["scan"] + 2) + 0.05, K["scan_2"] - 0.05),
    tag("mech", "2ND CENTURY BC", K["sky"] + 0.4, k("sky.turn", K["sky"] + 2) - 0.05),
    tag("pedal", "1 TURN", k("bike.turn", K["bike"] + 1.6) + 0.3, k("bike.two", K["bike"] + 4.5) + 0.3),
    tag("wheel", "3 TURNS", k("bike.back", K["bike"] + 2.8) + 0.2, k("bike.two", K["bike"] + 4.5) + 0.3),
])
voices = "\n".join(f'      <audio id="vo{i}" class="clip" data-start="{l["start"]}" data-duration="{l["dur"]}" data-track-index="8" src="assets/audio/{l["file"]}"></audio>' for i, l in enumerate(lines))
kx = k("scan.xrays", K["scan"] + 0.6)
html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={Wd}, height={Ht}" />
    <script type="importmap">{{ "imports": {{ "three": "./assets/three.module.min.js" }} }}</script>
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {{ --ink: #120c08; --font: "Inter Display", "Inter", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {Wd}px; height: {Ht}px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: {Wd}px; height: {Ht}px; overflow: hidden; }}
      #scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({SCALE}); transform-origin: 0 0; }}
      #gl, #prev {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: contrast(1.06) saturate(1.04); }}
      #prev {{ opacity: 0; filter: none; }}
      .vig {{ position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.38) 100%); }}
      #cap {{ position: absolute; left: 40px; right: 40px; top: 850px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.4); }}
      #brand {{ position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
      .tag {{ position: absolute; left: 540px; top: 900px; width: 0; height: 0; font-family: var(--font); font-weight: 900; }}
      .tag i {{ position: absolute; left: -10px; top: -10px; width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 5px solid var(--ink); }}
      .tag span {{ position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); white-space: nowrap; font-size: 38px; letter-spacing: 2px; color: var(--ink); background: #f6efdf; border: 6px solid var(--ink); border-radius: 14px; padding: 6px 18px; box-shadow: 0 7px 0 var(--ink); }}
      #flash {{ position: absolute; inset: 0; background: #cfefff; opacity: 0; pointer-events: none; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <canvas id="prev" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="1" width="{Wd}" height="{Ht}"></canvas>
      <div class="vig"></div>
      <div id="scale">
{tags}
        <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
        <div id="brand" class="clip" data-start="{END - 1.7:.3f}" data-duration="1.7" data-track-index="7"><div class="pill"><span class="rock"></span>StickmanETalk</div></div>
      </div>
      <div id="flash"></div>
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
      tl.fromTo("#flash", {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.45, immediateRender: false }}, {kx:.3f});
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="./assets/scenes.js"></script>
  </body>
</html>
"""
(HERE / ("hf/animatic.html" if HALF else "hf/index.html")).write_text(html)
print("END", END, "lines", len(lines), "caps", len(caps))
print(json.dumps(K))
