"""Builds hf/index.html (1080x1920, 30 fps) for "My Bed on Monday Morning" (comedy Short, no narrator).
The beats (K) drive the 3D shots in hf/assets/scenes.js, the speech bubbles, and the sound mix (mix_bed.py).
--half writes a 540x960 animatic page (hf/animatic.html)."""
import json, pathlib, sys
HERE = pathlib.Path(__file__).parent; HALF = "--half" in sys.argv
K = {"up": 1.6, "grab": 3.0, "plead": 4.4, "run": 6.8, "office": 8.8, "reveal": 10.6, "boss": 13.0, "bossYell": 13.0, "move": 15.4, "sleep": 17.6}
END = 20.2
# speech bubbles: (who, start, end, html)
B = [("tok", K["up"] + 0.35, K["grab"] - 0.1, 'Monday. Let\'s <b>GO!</b> 💪'),
     ("pillow", K["plead"] + 0.2, K["run"] - 0.15, 'Just 5 more minutes… 🥺'),
     ("tok", K["run"] + 0.05, K["office"] - 0.3, 'NO. I have <b>WORK!</b>'),
     ("pillow", K["reveal"] + 0.6, K["boss"] - 0.1, 'I\'ll wait. 😏'),
     ("boss", K["boss"] + 0.35, K["move"] - 0.1, 'WHY is there a <b>BED</b> in my office?!'),
     ("boss", K["move"] + 1.15, K["sleep"] - 0.05, '…Move over.')]
timing = {"end": END, "k": K, "bubbles": B}
(HERE / "timing.json").write_text(json.dumps(timing, indent=1))
SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
bub = "\n".join(f'        <div id="b{i}" class="bub clip b-{w}" data-who="{w}" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-track-index="5"><span>{h}</span></div>' for i, (w, a, b, h) in enumerate(B))
html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={Wd}, height={Ht}" />
    <script type="importmap">{{ "imports": {{ "three": "./assets/three.module.min.js" }} }}</script>
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {{ --ink: #1d140e; --gold: #ffd23f; --font: "Inter Display", "Inter", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {Wd}px; height: {Ht}px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: {Wd}px; height: {Ht}px; overflow: hidden; }}
      #scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({SCALE}); transform-origin: 0 0; }}
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: contrast(1.05) saturate(1.08); }}
      .vig {{ position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.38) 100%); }}
      #title {{ position: absolute; left: 50px; right: 50px; top: 170px; text-align: center; font-family: var(--font); font-weight: 900; font-size: 60px; line-height: 1.05; color: #fff;
               -webkit-text-stroke: 12px var(--ink); paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.4); }}
      #title .pt {{ display: inline-block; margin-top: 14px; padding: 6px 22px; border-radius: 14px; background: var(--gold); color: var(--ink); -webkit-text-stroke: 0; font-size: 40px; letter-spacing: 3px; box-shadow: 0 6px 0 var(--ink); border: 5px solid var(--ink); }}
      #wishes {{ position: absolute; right: 56px; top: 330px; font-family: var(--font); font-weight: 900; font-size: 34px; letter-spacing: 2px; color: var(--gold); -webkit-text-stroke: 8px var(--ink); paint-order: stroke fill; transform-origin: 100% 50%; }}
      #wishes b {{ display: inline-block; min-width: 40px; text-align: center; font-size: 46px; color: #fff; }}
      .bub {{ position: absolute; left: 540px; top: 800px; transform: translate(-50%, -100%); max-width: 760px; width: max-content; font-family: var(--font); font-weight: 800; font-size: 54px; line-height: 1.12; color: var(--ink);
              background: #fff; border: 7px solid var(--ink); border-radius: 36px; padding: 22px 34px; text-align: center; box-shadow: 0 10px 0 var(--ink); }}
      .bub::after {{ content: ""; position: absolute; left: 50%; bottom: -34px; margin-left: -20px; border: 20px solid transparent; border-top: 28px solid var(--ink); }}
      .bub b {{ color: #c0392b; font-weight: 900; }}
      .b-pillow {{ background: #fff0f4; }} .b-boss {{ background: #eceef2; }}
      .num {{ position: absolute; left: 0; right: 0; top: 560px; text-align: center; font-family: var(--font); font-weight: 900; line-height: 1; }}
      .num .n {{ display: block; font-size: 190px; color: var(--gold); -webkit-text-stroke: 16px var(--ink); paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,0.4); }}
      .num .l {{ display: inline-block; margin-top: 14px; padding: 10px 24px; border-radius: 14px; background: rgba(29,20,14,0.85); font-size: 38px; letter-spacing: 3px; color: #fff; }}
      #brand {{ position: absolute; left: 0; right: 0; top: 1380px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
      #brand .sub {{ margin-top: 26px; font-size: 40px; letter-spacing: 6px; color: #ffe066; -webkit-text-stroke: 8px #1d140e; paint-order: stroke fill; }}
      #flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <div class="vig"></div>
      <div id="scale">
        <div id="title" class="clip" data-start="0" data-duration="{END}" data-track-index="2">My bed every Monday morning 😩</div>
        <div id="c-7" class="num clip" data-start="0.15" data-duration="{K['up'] - 0.15:.3f}" data-track-index="4" style="top:1180px"><span class="n">7:00</span><span class="l">MONDAY</span></div>
        <div id="c-9" class="num clip" data-start="{K['office'] + 0.15:.3f}" data-duration="{K['reveal'] - K['office'] - 0.15:.3f}" data-track-index="4" style="top:1200px"><span class="n">9:00</span><span class="l">AT WORK, FINALLY</span></div>
        <div id="c-win" class="num clip" data-start="{K['sleep'] + 0.4:.3f}" data-duration="{END - K['sleep'] - 0.4:.3f}" data-track-index="4" style="top:300px"><span class="n" style="font-size:120px">MONDAY</span><span class="l">WINS. AGAIN.</span></div>
{bub}
        <div id="brand" class="clip" data-start="{K['sleep'] + 0.2:.3f}" data-duration="{END - K['sleep'] - 0.2:.3f}" data-track-index="7"><div class="pill"><span class="rock"></span>THE CAVE TALK</div><div class="sub">FOLLOW FOR MORE</div></div>
      </div>
      <div id="flash"></div>
      <svg width="0" height="0" style="position:absolute"><filter id="whip" x="-5%" y="0" width="110%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur id="wb" stdDeviation="0 0" edgeMode="duplicate" /></filter></svg>
      <audio id="bed" class="clip" data-start="0" data-duration="{END}" data-track-index="9" src="assets/audio/bed.wav"></audio>
    </div>
    <script>
      window.TIMING = {json.dumps(timing)};
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const K = window.TIMING.k;
      tl.from("#title", {{ y: -60, opacity: 0, duration: 0.35, ease: "back.out(2)" }}, 0.05);
      tl.from("#title .pt", {{ scale: 0.3, duration: 0.3, ease: "back.out(3)" }}, 0.25);
      document.querySelectorAll(".bub").forEach((el) => {{ const a = parseFloat(el.dataset.start), b = a + parseFloat(el.dataset.duration);
        tl.from(el, {{ scale: 0.4, opacity: 0, duration: 0.22, ease: "back.out(2.6)", transformOrigin: "50% 100%" }}, a);
        tl.to(el, {{ scale: 0.85, opacity: 0, duration: 0.12, ease: "power2.in" }}, b - 0.12); }});
      document.querySelectorAll(".num").forEach((el) => tl.from(el, {{ scale: 0.3, opacity: 0, duration: 0.28, ease: "back.out(2.8)" }}, parseFloat(el.dataset.start)));
      tl.from("#brand .pill", {{ y: 120, opacity: 0, duration: 0.4, ease: "back.out(2)" }}, K.sleep + 0.2);
      tl.from("#brand .rock", {{ rotation: -200, scale: 0.3, duration: 0.5, ease: "back.out(2)" }}, K.sleep + 0.3);
      tl.from("#brand .sub", {{ opacity: 0, y: 20, duration: 0.3, ease: "power2.out" }}, K.sleep + 0.55);
      [K.grab, K.reveal].forEach((x) => tl.fromTo("#flash", {{ opacity: 0.3 }}, {{ opacity: 0, duration: 0.25, immediateRender: false }}, x));
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="./assets/scenes.js"></script>
  </body>
</html>
"""
(HERE / ("hf/animatic.html" if HALF else "hf/index.html")).write_text(html)
print("END", END, "bubbles", len(B))
