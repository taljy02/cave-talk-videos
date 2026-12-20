"""Builds hf_open/index.html: the karate cold open (owner 2026-12-19), 4.6 s, 1080x1920, rendered on its own and joined before the main cut.
Same room, characters and effects as hf/ (hf_open/assets is a copy; scenes.js there adds opener cases 101-105). No narration: music + effects only.
--half writes hf_open/animatic.html (540x960)."""
import json, pathlib, sys
HERE = pathlib.Path(__file__).parent; HALF = "--half" in sys.argv
SHOTS = [[101, 0.0, 1.0], [102, 1.0, 1.8], [103, 1.8, 2.6], [104, 2.6, 3.7], [105, 3.7, 4.6]]; END = 4.6
import re
VW = json.loads((HERE / "vo/opener/words.json").read_text())["words"]
caps = []
for i, w in enumerate(VW):
    nxt = VW[i + 1]["s"] if i + 1 < len(VW) else END; caps.append([w["s"], round(min(nxt, w["e"] + 0.5), 3), re.sub(r"[.,…!]+$", "", w["w"]).upper() if w["w"].lower().startswith(("karate", "master")) else re.sub(r"[.,…!]+$", "", w["w"])])
timing = {"end": END, "shots": [[c, a, b, 0] for c, a, b in SHOTS], "opener": True}
(HERE / "timing_open.json").write_text(json.dumps(timing, indent=1))
S = 0.5 if HALF else 1.0; W, H = int(1080 * S), int(1920 * S)
html = f"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width={W}, height={H}" />
<script type="importmap">{{ "imports": {{ "three": "./assets/three.module.min.js" }} }}</script><script src="assets/gsap.min.js"></script>
<style>* {{ margin: 0; padding: 0; box-sizing: border-box; }} html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #0b1020; }}
#root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }} #gl {{ position: absolute; inset: 0; width: {W}px; height: {H}px; filter: saturate(1.08) contrast(1.06); }}
#flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }}
#rflash {{ position: absolute; inset: 0; opacity: 0; pointer-events: none; background: radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,40,30,0.15) 30%, rgba(200,0,0,0.75) 100%); }}
#pov {{ display: none; }}
#scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({S}); transform-origin: 0 0; }}
#cap {{ position: absolute; left: 40px; right: 40px; top: 1260px; height: 130px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: "Inter Display", "Inter", sans-serif; font-weight: 900; font-size: 96px; line-height: 1; letter-spacing: 1px; color: #fff; -webkit-text-stroke: 14px #14181f; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35), 0 0 28px rgba(0,0,0,0.55); }}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{W}" data-height="{H}">
<canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{W}" height="{H}"></canvas>
<div id="rflash" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div><div id="flash" class="clip" data-start="0" data-duration="{END}" data-track-index="5"></div>
<div id="scale"><div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div></div>
<div id="pov" class="clip" data-start="0" data-duration="{END}" data-track-index="4"><div id="ret"></div></div></div>
<script>window.TIMING = {json.dumps(timing)}; window.__timelines = window.__timelines || {{}}; const tl = gsap.timeline({{ paused: true }}); const CAPS = {json.dumps(caps)}; const capEl = document.getElementById("cap"); let last = null; const clock = {{ t: 0 }};
tl.to(clock, {{ t: {END}, duration: {END}, ease: "none", onUpdate: () => {{ const t = clock.t, c = CAPS.find((x) => t >= x[0] && t < x[1]);
  if (c !== last) {{ capEl.textContent = c ? c[2] : ""; last = c; const w = capEl.scrollWidth; capEl.dataset.fit = w > 1000 ? 1000 / w : 1; }}
  const k = c ? Math.min(1, (t - c[0]) / 0.08) : 1; capEl.style.transform = `scale(${{(1.08 - 0.08 * k) * capEl.dataset.fit}})`; }} }}, 0);
window.__timelines["main"] = tl;</script>
<script type="module" src="./assets/scenes.js?v=7"></script></body></html>
"""
(HERE / ("hf_open/animatic.html" if HALF else "hf_open/index.html")).write_text(html); print("opener", END, "s,", len(SHOTS), "shots")
