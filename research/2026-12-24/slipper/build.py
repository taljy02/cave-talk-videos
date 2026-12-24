"""Builds hf/index.html (1080x1920, 30 fps) for "She Was On Your Slipper" from script.json + the narration's word timings (vo/hype).
Every shot starts on a word (script.json), so peak motion lands on the action verbs. Captions show one word at a time.
--half writes hf/animatic.html (540x960)."""
import json, re, pathlib, sys
HERE = pathlib.Path(__file__).parent; HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); W = json.loads((HERE / "vo/words.json").read_text())
# v2: shot lengths are set by the action; each line starts "vo" seconds into its shot (script.json), so the bite gets its silence
SAY, DELAY = {}, {1: 0.3, 5: 0.35, 8: 2.0}  # DELAY: badges that wait for their beat
shots, starts, t0 = [], {}, 0.0
for case, dur, vo in S["cut"]: shots.append([case, round(t0, 3), round(t0 + dur, 3), case]); starts[case] = t0 + vo; t0 += dur
END = round(t0, 2); LT0 = {x["line"]: x["a"] for x in json.loads((HERE / "vo/timing.json").read_text())}
for w in W: w["s"], w["e"] = round(w["s"] - LT0[w["line"]] + starts[w["line"]], 3), round(w["e"] - LT0[w["line"]] + starts[w["line"]], 3)
caps, grp = [], []
def flush(nxt):
    if grp: caps.append([grp[0]["s"], round(min(nxt, grp[-1]["e"] + 0.45), 3), re.sub(r"[.,\u2026]+$", "", " ".join(g["w"] for g in grp))]); grp.clear()
for w in W:  # captions in readable chunks: up to 13 characters, never across a sentence end or a line
    if grp and (len(" ".join(g["w"] for g in grp)) + 1 + len(w["w"]) > 13 or grp[-1]["line"] != w["line"] or grp[-1]["w"][-1] in ".!?,"): flush(w["s"])
    grp.append(w)
flush(END)
bite = next(w["s"] for w in W if w["line"] == 8 and w["w"].lower().startswith("didn")) # the bite lands on "didn't"
timing = {"bite": round(bite, 3), "end": END, "shots": shots}
(HERE / "timing.json").write_text(json.dumps({**timing, "caps": caps}, indent=1))
SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
tags = "\n".join(f'        <div class="tag clip" data-start="{a + DELAY.get(c, 0.08):.3f}" data-duration="{b - a - DELAY.get(c, 0.08) - 0.02:.3f}" data-track-index="6"><span>{S["badges"][str(c)]}</span></div>'
                 for c, a, b, li in shots if str(c) in S["badges"])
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
      html, body {{ width: {Wd}px; height: {Ht}px; overflow: hidden; background: #0b1020; }}
      #root {{ position: relative; width: {Wd}px; height: {Ht}px; overflow: hidden; }}
      #scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({SCALE}); transform-origin: 0 0; }}
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: saturate(1.08) contrast(1.06); }}
      #cap {{ position: absolute; left: 40px; right: 40px; top: 1260px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35), 0 0 28px rgba(0,0,0,0.55); }}
      #pov {{ position: absolute; inset: 0; opacity: 0; pointer-events: none; background: radial-gradient(ellipse 60% 45% at 50% 48%, rgba(0,0,0,0) 40%, rgba(40,0,0,0.75) 100%); }}
      #ret {{ position: absolute; left: 0; top: 0; width: 360px; height: 360px; margin: -180px 0 0 -180px; border: 10px solid #ff3a2e; border-radius: 50%; box-shadow: 0 0 30px #ff3a2e, inset 0 0 20px rgba(255,58,46,0.6); }}
      #ret::before, #ret::after {{ content: ""; position: absolute; background: #ff3a2e; }}
      #ret::before {{ left: 50%; top: -60px; bottom: -60px; width: 8px; margin-left: -4px; }}
      #ret::after {{ top: 50%; left: -60px; right: -60px; height: 8px; margin-top: -4px; }}
      #rflash {{ position: absolute; inset: 0; opacity: 0; pointer-events: none; background: radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,40,30,0.15) 30%, rgba(200,0,0,0.75) 100%); }}
      #hook {{ position: absolute; left: 60px; right: 60px; top: 470px; text-align: center; font-family: var(--font); font-weight: 900; font-size: 84px; line-height: 1.05; color: #ffe066; -webkit-text-stroke: 12px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
      #flash {{ position: absolute; inset: 0; background: #ffffff; opacity: 0; pointer-events: none; }}
      .tag {{ position: absolute; left: 540px; top: 400px; width: 0; height: 0; font-family: var(--font); font-weight: 900; }}
      .tag span {{ position: absolute; left: 50%; bottom: 0; transform: translateX(-50%) rotate(-2deg); white-space: nowrap; font-size: 68px; letter-spacing: 3px; color: #fff; background: #e0322f; border: 8px solid #fff; border-radius: 16px; padding: 8px 28px; box-shadow: 0 10px 18px rgba(0,0,0,0.45), 0 0 0 4px #9c1c1a; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <div id="scale">
{tags}
        <div id="pov" class="clip" data-start="0" data-duration="{END}" data-track-index="4"><div id="ret"></div></div>
        <div id="rflash" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div>
        <div id="hookwrap" class="clip" data-start="0" data-duration="{shots[0][2]:.3f}" data-track-index="7"><div id="hook">{S["hook"]}</div></div>
        <div id="flash" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div>
        <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
      </div>
      <audio id="vo" class="clip" data-start="0" data-duration="{END}" data-track-index="8" src="assets/audio/vo.wav"></audio>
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
        tl.from(el.querySelector("span"), {{ scale: 0.4, opacity: 0, duration: 0.3, ease: "back.out(2.5)" }}, a); tl.to(el, {{ opacity: 0, duration: 0.15 }}, b - 0.15); }});
      tl.to("#hook", {{ opacity: 0, duration: 0.12 }}, {shots[0][2] - 0.12:.3f});
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="./assets/scenes.js?v=20"></script>
  </body>
</html>
"""
(HERE / ("hf/animatic.html" if HALF else "hf/index.html")).write_text(html)
print("END", END, len(shots), "shots", [(c, round(b - a, 2)) for c, a, b, li in shots])
