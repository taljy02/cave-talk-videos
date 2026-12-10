"""Builds hf/index.html for the Stonehenge explainer from the timing table below.
Caption times are spread over each narration line by spoken length (no word-level
transcript is available in this container)."""
import json, re, subprocess, pathlib

HERE = pathlib.Path(__file__).parent
AUD = HERE / "hf/assets/audio"
END = 39.8

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))

# (start, [(caption with *highlight*, spoken words), ...])
LINES = [
    (0.15, [("No wheels.", "No wheels."), ("No metal.", "No metal."), ("And this stone", "And this stone"), ("weighs *25 tons.*", "weighs twenty-five tons.")]),
    (4.45, [("*Thirty* of them", "Thirty of them"), ("came from a wood,", "came from a wood,"), ("*25 km* away.", "twenty-five kilometres away.")]),
    (8.40, [("The best theory?", "The best theory?"), ("A wooden *sledge*,", "A wooden sledge,"), ("sliding on greased", "sliding on greased"), ("*timber rails.*", "timber rails."),
            ("In a 1995 test,", "In a nineteen ninety-five test,"), ("over *100 people*", "over a hundred people"), ("moved a *40-ton* slab", "moved a forty-ton slab"), ("this way.", "this way.")]),
    (19.40, [("To stand it up,", "To stand it up,"), ("dig a *pit*", "dig a pit"), ("with one sloping side.", "with one sloping side."), ("*Tip* the stone in.", "Tip the stone in."),
             ("Then *haul* it upright", "Then haul it upright"), ("with ropes.", "with ropes.")]),
    (26.20, [("Now the *twist.*", "Now the twist."), ("The stones on top", "The stones on top"), ("are locked on with", "are locked on with"), ("*woodworking joints.*", "woodworking joints."),
             ("*Mortise* and *tenon.*", "Mortise and tenon."), ("Like a wooden table...", "Like a wooden table..."), ("made of *stone.*", "made of stone.")]),
    (35.30, [("*4,500 years* later...", "Four and a half thousand years later..."), ("it's still standing.", "it's still standing.")]),
]

# chunk start offsets inside each line, anchored on the pauses silencedetect found
OFFS = [[0, 1.04, 1.9, 2.6], [0, 0.75, 1.98], [0, 1.33, 2.64, 3.7, 5.23, 7.36, 8.45, 9.85],
        [0, 0.9, 1.5, 3.22, 4.72, 5.8], [0, 1.39, 2.3, 3.3, 4.88, 6.0, 7.73], [0, 2.14]]
caps = []
for i, ((t0, chunks), offs) in enumerate(zip(LINES, OFFS), 1):
    d = dur(AUD / f"vo{i}.wav")
    ends = offs[1:] + [d + 0.25]
    for (c, _), a, b in zip(chunks, offs, ends):
        caps.append((round(t0 + a, 2), round(b - a, 2), c))
last = caps[-1]; caps[-1] = (last[0], round(END - last[0], 2), last[2])  # hold the last line to the end

def cap_html(c):
    return re.sub(r"\*(.+?)\*", r'<span class="hl">\1</span>', c)

def at(text, key):  # start time of the caption that contains key
    for t, s, c in caps:
        if key in c: return t
    raise KeyError(key)

T = {k: at(v[0], v[1]) for k, v in {
    "tons": (0, "25 tons"), "km": (0, "25 km"), "people": (0, "100 people"), "ton40": (0, "40-ton"),
    "dig": (0, "*pit*"), "tip": (0, "*Tip*"), "haul": (0, "*haul*"), "mortise": (0, "*Mortise*"), "years": (0, "4,500"),
}.items()}

SHOTS = [("hero", 0.0, 4.42), ("sledge", 8.3, 11.0), ("pit", 19.3, 6.92), ("joints", 26.2, 9.0), ("finale", 35.2, END - 35.2)]

clips = f'      <canvas id="gl" class="clip shot" data-start="0" data-duration="{END}" data-track-index="0" width="1080" height="1920"></canvas>' 
capdivs = "\n".join(
    f'      <div id="cap{i:02d}" class="cap clip" data-start="{t}" data-duration="{s}" data-track-index="5"><span class="capin">{cap_html(c)}</span></div>'
    for i, (t, s, c) in enumerate(caps))
cuts = [4.4, 8.3, 19.3, 26.2, 35.2]

html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/gsap.min.js"></script>
    <script src="assets/three.module.min.js" type="module"></script>
    <style>
      :root {{
        --cream: #f2e3bf; --ink: #1d140e; --tan: #c79c62; --fire: #e2632b; --gold: #ffe066;
        --font-display: "Archivo Black", sans-serif;
      }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--ink); }}
      .shot {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
      #aerial {{ position: absolute; inset: 0; overflow: hidden; }}
      #aerial img {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
      .vig {{ position: absolute; inset: 0; pointer-events: none;
        background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(29,20,14,0.55) 100%); }}
      .font {{ font-family: var(--font-display); }}
      .cap {{ position: absolute; left: 90px; right: 150px; top: 1250px; text-align: center; }}
      .capin {{ display: inline-block; font-family: var(--font-display); font-size: 74px; line-height: 1.1; color: var(--cream);
        -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; }}
      .hl {{ color: var(--ink); -webkit-text-stroke: 0; background: var(--gold); padding: 0 14px 4px; border-radius: 10px;
        box-shadow: 0 6px 0 var(--ink); display: inline-block; }}
      .tag {{ position: absolute; font-family: var(--font-display); color: var(--ink); background: var(--cream); border: 6px solid var(--ink);
        border-radius: 14px; padding: 8px 20px; font-size: 40px; box-shadow: 0 8px 0 var(--ink); white-space: nowrap; }}
      #header {{ position: absolute; top: 150px; left: 0; right: 0; text-align: center; }}
      #header .tag {{ position: relative; display: inline-block; font-size: 38px; }}
      #header .tag b {{ color: #a8381a; }}
      .big {{ position: absolute; left: 0; right: 0; text-align: center; font-family: var(--font-display); color: var(--gold);
        -webkit-text-stroke: 18px var(--ink); paint-order: stroke fill; line-height: 1; }}
      .big small {{ display: block; font-size: 52px; color: var(--cream); margin-top: 6px; }}
      .step {{ position: absolute; left: 70px; font-family: var(--font-display); font-size: 46px; color: var(--cream);
        -webkit-text-stroke: 10px var(--ink); paint-order: stroke fill; }}
      .step i {{ font-style: normal; display: inline-block; width: 70px; height: 70px; border-radius: 50%; background: var(--fire);
        color: var(--cream); -webkit-text-stroke: 0; text-align: center; line-height: 70px; border: 6px solid var(--ink); margin-right: 14px; font-size: 40px; vertical-align: middle; }}
      #flash {{ position: absolute; inset: 0; background: var(--cream); opacity: 0; pointer-events: none; }}
      svg.ov {{ position: absolute; inset: 0; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
{clips}
      <div id="aerial" class="clip" data-start="4.4" data-duration="3.9" data-track-index="0">
        <svg class="ov" viewBox="0 0 1080 1920" data-layout-allow-overflow>
          <path id="route" d="M540 900 C 470 700, 640 520, 560 330" fill="none" stroke="#1d140e" stroke-width="22" stroke-linecap="round" />
          <path id="route2" d="M540 900 C 470 700, 640 520, 560 330" fill="none" stroke="#ffe066" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 26" />
          <circle id="pinA" cx="560" cy="330" r="26" fill="#e2632b" stroke="#1d140e" stroke-width="8" />
          <circle id="pinB" cx="540" cy="900" r="26" fill="#e2632b" stroke="#1d140e" stroke-width="8" />
        </svg>
        <div id="tagA" class="tag" style="left: 610px; top: 250px;">West Woods</div>
        <div id="tagB" class="tag" style="left: 600px; top: 930px;">Stonehenge</div>
        <div id="tagKm" class="big" style="top: 560px; font-size: 120px; left: 90px; right: auto;">25 km</div>
      </div>
      <div class="vig"></div>

      <div id="header" class="clip" data-start="0.3" data-duration="{END - 0.3:.2f}" data-track-index="2"><div class="tag">HOW THEY BUILT <b>STONEHENGE</b></div></div>

      <div id="tons" class="big clip" data-start="{T['tons']}" data-duration="{4.4 - T['tons']:.2f}" data-track-index="3" style="top: 330px; font-size: 210px;"><span id="tonsN">0</span><small>TONS EACH</small></div>
      <div id="noWheels" class="clip" data-start="0.15" data-duration="1.9" data-track-index="3">
        <svg class="ov" viewBox="0 0 1080 1920" data-layout-allow-overflow>
          <g id="wheel" transform="translate(540 520)">
            <circle r="120" fill="none" stroke="#f2e3bf" stroke-width="26" />
            <path d="M0 -120 V120 M-120 0 H120" stroke="#f2e3bf" stroke-width="18" />
            <path d="M-170 -170 L170 170" stroke="#e2632b" stroke-width="36" stroke-linecap="round" />
          </g>
        </svg>
      </div>

      <div id="people" class="big clip" data-start="{T['people']}" data-duration="{19.3 - T['people']:.2f}" data-track-index="3" style="top: 330px; font-size: 150px;">100+<small>PEOPLE PULLING</small></div>
      <div id="ton40" class="tag clip" data-start="{T['ton40']}" data-duration="{19.3 - T['ton40']:.2f}" data-track-index="4" style="left: 330px; top: 650px; font-size: 56px; background: var(--gold);">40-TON SLAB</div>
      <div id="test95" class="tag clip" data-start="{T['people'] - 0.9:.2f}" data-duration="{19.3 - T['people'] + 0.9:.2f}" data-track-index="4" style="left: 70px; top: 260px; font-size: 34px;">1995 TEST</div>

      <div id="s1" class="step clip" data-start="{T['dig']}" data-duration="{26.2 - T['dig']:.2f}" data-track-index="3" style="top: 300px;"><i>1</i>DIG A PIT</div>
      <div id="s2" class="step clip" data-start="{T['tip']}" data-duration="{26.2 - T['tip']:.2f}" data-track-index="3" style="top: 400px;"><i>2</i>TIP IT IN</div>
      <div id="s3" class="step clip" data-start="{T['haul']}" data-duration="{26.2 - T['haul']:.2f}" data-track-index="3" style="top: 500px;"><i>3</i>HAUL IT UP</div>

      <div id="lblM" class="clip" data-start="27.3" data-duration="3.6" data-track-index="3">
        <svg class="ov" viewBox="0 0 1080 1920" data-layout-allow-overflow><path id="arM" d="M820 440 L820 545" stroke="#1d140e" stroke-width="16" stroke-linecap="round" /><path d="M820 440 L820 545" stroke="#ffe066" stroke-width="7" stroke-linecap="round" /></svg>
        <div class="tag" style="left: 620px; top: 360px; background: var(--gold);">MORTISE (hole)</div>
      </div>
      <div id="lblT" class="clip" data-start="{T['mortise'] - 0.6:.2f}" data-duration="3.0" data-track-index="4">
        <svg class="ov" viewBox="0 0 1080 1920" data-layout-allow-overflow><path d="M792 1110 L792 1075" stroke="#1d140e" stroke-width="16" stroke-linecap="round" /><path d="M792 1110 L792 1075" stroke="#ffe066" stroke-width="7" stroke-linecap="round" /></svg>
        <div class="tag" style="left: 610px; top: 1110px; background: var(--gold);">TENON (peg)</div>
      </div>

      <div id="years" class="big clip" data-start="{T['years']}" data-duration="{END - T['years']:.2f}" data-track-index="3" style="top: 330px; font-size: 170px;"><span id="yearsN">0</span><small>YEARS AND COUNTING</small></div>

{capdivs}
      <div id="grain"></div>
      <div id="flash"></div>
      <audio id="mix" class="clip" data-start="0" data-duration="{END}" data-track-index="9" src="assets/audio/mix.wav"></audio>
    </div>

    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const T = {json.dumps(T)};
      // captions pop in
      document.querySelectorAll(".cap").forEach((el) => {{
        const t = parseFloat(el.dataset.start);
        tl.from(el.querySelector(".capin"), {{ scale: 0.6, opacity: 0, duration: 0.18, ease: "back.out(3)" }}, t);
      }});
      // hook: crossed-out wheel, then the ton counter
      tl.from("#wheel", {{ scale: 0, rotation: -90, svgOrigin: "540 520", duration: 0.35, ease: "back.out(2)" }}, 0.15);
      tl.to("#wheel", {{ opacity: 0, duration: 0.2 }}, 1.85);
      const tons = {{ v: 0 }};
      tl.from("#tons", {{ scale: 0.4, opacity: 0, duration: 0.25, ease: "back.out(2.5)" }}, T.tons);
      tl.to(tons, {{ v: 25, duration: 0.7, ease: "power2.out", onUpdate: () => (document.getElementById("tonsN").textContent = Math.round(tons.v)) }}, T.tons);
      tl.from("#header .tag", {{ y: -40, opacity: 0, duration: 0.3, ease: "back.out(2)" }}, 0.3);
      // aerial map: slow push, route draws, pins pop
      const len = 700;
      tl.fromTo(["#route", "#route2"], {{ strokeDasharray: len + " " + len, strokeDashoffset: len }}, {{ strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", immediateRender: false }}, 5.0);
      tl.set("#route2", {{ strokeDasharray: "1 26" }}, 6.41);
      tl.from(["#pinA", "#pinB"], {{ scale: 0, transformOrigin: "50% 50%", duration: 0.3, ease: "back.out(3)", stagger: 0.2 }}, 4.6);
      tl.from(["#tagB", "#tagA"], {{ opacity: 0, x: -30, duration: 0.25, stagger: 0.6 }}, 4.7);
      tl.from("#tagKm", {{ scale: 0.4, opacity: 0, duration: 0.3, ease: "back.out(2.5)" }}, T.km);
      // sledge stats
      tl.from("#test95", {{ x: -60, opacity: 0, duration: 0.25 }}, T.people - 0.9);
      tl.from("#people", {{ scale: 0.4, opacity: 0, duration: 0.25, ease: "back.out(2.5)" }}, T.people);
      tl.from("#ton40", {{ scale: 0.3, opacity: 0, rotation: -8, duration: 0.3, ease: "back.out(2.5)" }}, T.ton40);
      // pit steps
      ["#s1", "#s2", "#s3"].forEach((s, i) => tl.from(s, {{ x: -80, opacity: 0, duration: 0.3, ease: "back.out(2)" }}, [T.dig, T.tip, T.haul][i]));
      // joint labels: mortise label follows the holes down as the lintel turns
      tl.from("#lblM", {{ opacity: 0, y: -30, duration: 0.25 }}, 27.3);
      tl.to("#lblM", {{ y: 120, duration: 2.4, ease: "sine.inOut" }}, 27.6);
      tl.to("#lblM", {{ opacity: 0, duration: 0.2 }}, 30.7);
      tl.from("#lblT", {{ opacity: 0, y: 30, duration: 0.25 }}, T.mortise - 0.6);
      // finale counter
      const yrs = {{ v: 0 }};
      tl.from("#years", {{ scale: 0.4, opacity: 0, duration: 0.25, ease: "back.out(2.5)" }}, T.years);
      tl.to(yrs, {{ v: 4500, duration: 1.4, ease: "power2.out", onUpdate: () => (document.getElementById("yearsN").textContent = Math.round(yrs.v / 10) * 10 >= 1000 ? (Math.round(yrs.v / 10) * 10).toLocaleString("en-US") : Math.round(yrs.v / 10) * 10) }}, T.years);
      // cream flash on every cut
      {json.dumps(cuts)}.forEach((c) => tl.fromTo("#flash", {{ opacity: 0.85 }}, {{ opacity: 0, duration: 0.25, ease: "power2.out", immediateRender: false }}, c));
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module">
      import {{ grain }} from "./assets/stone-kit.js";
      import "./assets/scenes.js";
      grain(document.getElementById("grain"), window.__timelines["main"], {END}, {{ opacity: 0.12 }});
    </script>
  </body>
</html>
"""
(HERE / "hf/index.html").write_text(html)
print(json.dumps(T))
for c in caps: print(c)
