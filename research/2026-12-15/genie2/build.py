"""Builds hf/index.html (1080x1920, 30 fps) for "Never Try to Outsmart a Genie, Pt. 2" (comedy Short, no narrator).
The beats (K) drive the 3D shots in hf/assets/scenes.js, the speech bubbles, the wish counter and the sound mix (mix_bed.py).
--half writes a 540x960 animatic page (hf/animatic.html)."""
import json, pathlib, sys
HERE = pathlib.Path(__file__).parent; HALF = "--half" in sys.argv
K = {"poof": 0.75, "w1": 1.7, "granted1": 3.9, "rain": 4.15, "tax": 6.3, "taxsay": 6.85, "sweep": 7.3, "one": 8.1, "w2": 9.7,
     "granted2": 12.8, "goat": 13.05, "baa": 14.3, "dont": 15.6, "final": 17.9}
END = 19.4
# speech bubbles: (who, start, end, html)
B = [("guy", K["w1"], K["granted1"] - 0.15, 'I wish for a <b>MILLION</b> dollars.'),
     ("genie", K["granted1"], K["granted1"] + 1.3, 'Granted. ✨'),
     ("tax", K["taxsay"], K["one"] - 0.05, 'Taxes.'),
     ("guy", K["w2"], K["granted2"] - 0.15, 'Fine. I wish I could eat <b>ANYTHING</b> and never get fat.'),
     ("genie", K["granted2"], K["goat"] + 0.6, 'Granted. ✨'),
     ("goat", K["baa"], K["baa"] + 1.0, '<b>BAAA!!</b>'),
     ("genie", K["dont"], K["final"] - 0.05, 'Sorry. I don\'t speak <b>goat</b>.')]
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
      .b-genie {{ background: #e4f2ff; }} .b-tax {{ background: #eceef2; }} .b-goat {{ background: #fff6d8; font-size: 76px; }}
      .num {{ position: absolute; left: 0; right: 0; top: 560px; text-align: center; font-family: var(--font); font-weight: 900; line-height: 1; }}
      .num .n {{ display: block; font-size: 190px; color: var(--gold); -webkit-text-stroke: 16px var(--ink); paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,0.4); }}
      .num .l {{ display: inline-block; margin-top: 14px; padding: 10px 24px; border-radius: 14px; background: rgba(29,20,14,0.85); font-size: 38px; letter-spacing: 3px; color: #fff; }}
      #brand {{ position: absolute; left: 0; right: 0; top: 1360px; text-align: center; font-family: var(--font); font-weight: 900; }}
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
        <div id="title" class="clip" data-start="0" data-duration="{END}" data-track-index="2">Never try to outsmart a genie 😤<br><span class="pt">PART 2</span></div>
        <div id="wishes" class="clip" data-start="{K['poof'] + 0.3:.3f}" data-duration="{END - K['poof'] - 0.3:.3f}" data-track-index="3">WISHES LEFT: <b id="wn">3</b></div>
        <div id="c-one" class="num clip" style="top:1260px" data-start="{K['one'] + 0.15:.3f}" data-duration="{K['w2'] - K['one'] - 0.15:.3f}" data-track-index="4"><span class="n">$1</span><span class="l">AFTER TAX</span></div>
{bub}
        <div id="brand" class="clip" data-start="{K['final'] + 0.2:.3f}" data-duration="{END - K['final'] - 0.2:.3f}" data-track-index="7"><div class="pill"><span class="rock"></span>THE CAVE TALK</div><div class="sub">FOLLOW FOR MORE</div></div>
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
      tl.from("#wishes", {{ x: 80, opacity: 0, duration: 0.3, ease: "back.out(2)" }}, K.poof + 0.3);
      [[K.granted1 + 0.35, "2"], [K.goat + 0.3, "1"]].forEach(([x, n]) => {{
        tl.set("#wn", {{ textContent: n }}, x); tl.fromTo("#wishes", {{ scale: 1.5 }}, {{ scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false }}, x); }});
      tl.set("#wn", {{ textContent: "3" }}, 0);
      document.querySelectorAll(".bub").forEach((el) => {{ const a = parseFloat(el.dataset.start), b = a + parseFloat(el.dataset.duration);
        tl.from(el, {{ scale: 0.4, opacity: 0, duration: 0.22, ease: "back.out(2.6)", transformOrigin: "50% 100%" }}, a);
        tl.to(el, {{ scale: 0.85, opacity: 0, duration: 0.12, ease: "power2.in" }}, b - 0.12); }});
      tl.from("#c-one", {{ scale: 0.3, opacity: 0, duration: 0.28, ease: "back.out(2.8)" }}, K.one + 0.15);
      tl.from("#brand .pill", {{ y: 120, opacity: 0, duration: 0.4, ease: "back.out(2)" }}, K.final + 0.2);
      tl.from("#brand .rock", {{ rotation: -200, scale: 0.3, duration: 0.5, ease: "back.out(2)" }}, K.final + 0.3);
      tl.from("#brand .sub", {{ opacity: 0, y: 20, duration: 0.3, ease: "power2.out" }}, K.final + 0.55);
      [K.poof, K.goat].forEach((x) => tl.fromTo("#flash", {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.25, immediateRender: false }}, x));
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
