"""Builds hf/index.html (1920x1080) for the Great Pyramid explainer from script.json.
Timing comes from the real narration files: each line is its own wav, and pauses found by
silencedetect place the subtitle chunk breaks inside a line."""
import json, re, subprocess, pathlib

HERE = pathlib.Path(__file__).parent
AUD = HERE / "hf/assets/audio"
LEAD, GAP_LINE, GAP_SCENE, TAIL = 0.6, 0.35, 0.9, 2.4

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))

def pauses(p):
    out = subprocess.run(["ffmpeg", "-v", "info", "-i", str(p), "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    return [(a, b) for a, b in zip(st, en) if a > 0.2]

def chunks(line):  # subtitle pieces: split at , . ? and keep each at most ~8 words
    parts = [p.strip() for p in re.split(r"(?<=[,.?])\s+", line) if p.strip()]
    out = []
    for p in parts:
        w = p.split()
        while len(w) > 9:
            cut = len(w) // 2; out.append(" ".join(w[:cut])); w = w[cut:]
        out.append(" ".join(w))
    return out

S = json.loads((HERE / "script.json").read_text())
t = LEAD; scenes = []; lines = []; subs = []
for si, sc in enumerate(S["scenes"]):
    if si: t += GAP_SCENE
    s0 = t
    for li, text in enumerate(sc["lines"]):
        if li: t += GAP_LINE
        f = AUD / f"{sc['id']}_{li + 1}.wav"; d = dur(f)
        lines.append({"scene": sc["id"], "i": li, "start": round(t, 3), "dur": round(d, 3), "text": text, "file": f.name})
        # subtitle timing: proportional by characters, snapped to detected pauses when the counts agree
        cs = chunks(text); ps = pauses(f); w = [len(c) for c in cs]; tot = sum(w)
        bounds = [0.0]
        if len(ps) >= len(cs) - 1 and len(cs) > 1:
            # pick the pause nearest each proportional boundary
            acc = 0
            for k in range(len(cs) - 1):
                acc += w[k]; guess = d * acc / tot
                best = min(ps, key=lambda p: abs((p[0] + p[1]) / 2 - guess)); bounds.append(best[1])
        else:
            acc = 0
            for k in range(len(cs) - 1):
                acc += w[k]; bounds.append(d * acc / tot)
        bounds.append(d)
        for k, c in enumerate(cs):
            subs.append({"start": round(t + bounds[k], 2), "end": round(t + bounds[k + 1] + (0.25 if k == len(cs) - 1 else 0), 2), "text": c})
        t += d
    scenes.append({"id": sc["id"], "chapter": sc["chapter"], "start": round(s0 - (0.5 if si else LEAD), 3)})
END = round(t + TAIL, 2)
for i, sc in enumerate(scenes):
    sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else END
    sc["start"] = max(0, sc["start"])

def line(sid, i): return next(l for l in lines if l["scene"] == sid and l["i"] == i)
def word(sid, i, w):  # time a word is spoken (proportional estimate inside its line)
    l = line(sid, i); k = l["text"].find(w); assert k >= 0, (sid, i, w)
    return round(l["start"] + l["dur"] * k / len(l["text"]), 2)

# ---- key times used by overlays and 3D scenes ----
K = {
    "blocks": word("hook", 0, "million"), "title": line("hook", 2)["start"],
    "h146": word("scale", 0, "146"), "years": word("scale", 1, "three"),
    "grooves": word("quarry", 1, "grooves"), "wedges": word("quarry", 1, "wedges"), "soak": word("quarry", 1, "soaked"), "crack": word("quarry", 2, "cracked"),
    "aswan": word("nile", 1, "Aswan"), "merer": word("nile", 2, "diary"),
    "sledges": line("sledge", 0)["start"], "pour": word("sledge", 1, "pouring"), "tested": word("sledge", 2, "physicists"), "half": word("sledge", 3, "half"), "wetsand": line("sledge", 3)["start"],
    "straight": word("ramps", 1, "straight"), "zigzag": word("ramps", 1, "zigzag"), "wrap": word("ramps", 1, "wrap"), "hatnub": word("ramps", 2, "Hatnub"), "ramp2018": line("ramps", 2)["start"],
    "gallery": word("inside", 0, "Grand"), "king": word("inside", 0, "King"), "relieving": word("inside", 1, "five"), "beams": word("inside", 1, "granite"),
    "tura": word("casing", 0, "white"), "stripped": word("casing", 1, "stripped"), "standing": word("casing", 2, "still"),
}
timing = {"end": END, "scenes": scenes, "k": K}
(HERE / "timing.json").write_text(json.dumps({**timing, "lines": lines, "subs": subs}, indent=1))

# ---- subtitles file (.srt) ----
def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n" for i, s in enumerate(subs)))

# ---- HTML ----
def esc(x): return x.replace("&", "&amp;").replace("<", "&lt;")
subdivs = f'      <div id="subs" class="sub clip" data-start="0" data-duration="{END}" data-track-index="6"><span id="subText"></span></div>' 
chapdivs = "\n".join(f'      <div id="ch-{c["id"]}" class="chapter clip" data-start="{c["start"] + 0.3:.2f}" data-duration="3.2" data-track-index="5"><span>{esc(c["chapter"])}</span></div>' for c in scenes if c["chapter"])
voices = "\n".join(f'      <audio id="vo-{l["scene"]}-{l["i"]}" class="clip" data-start="{l["start"]}" data-duration="{l["dur"]}" data-track-index="8" src="assets/audio/{l["file"]}"></audio>' for l in lines)

def tag(id_, text, start, end, cls="tag"):
    return f'      <div id="{id_}" class="{cls} clip" data-start="{start}" data-duration="{round(end - start, 2)}" data-track-index="4"><span>{esc(text)}</span></div>'
def sc_end(sid): return next(s["end"] for s in scenes if s["id"] == sid)

# anchored labels follow a 3D point (positions set by scenes.js each frame via data-anchor)
anch = [
    ("a-grooves", "Copper tools cut grooves", K["grooves"], sc_end("quarry"), "grooves"),
    ("a-wedges", "Wooden wedges", K["wedges"], sc_end("quarry"), "wedges"),
    ("a-dry", "DRY SAND", K["sledges"] + 0.8, sc_end("sledge"), "dry"),
    ("a-wet", "WET SAND", K["sledges"] + 0.8, sc_end("sledge"), "wet"),
    ("a-straight", "STRAIGHT RAMP", K["straight"], K["zigzag"] - 0.1, "straight"),
    ("a-zigzag", "ZIGZAG RAMP", K["zigzag"], K["wrap"] - 0.1, "zigzag"),
    ("a-spiral", "WRAP-AROUND RAMP", K["wrap"], K["ramp2018"] - 0.4, "spiral"),
    ("a-stairs", "Stairs", K["hatnub"] + 0.6, sc_end("ramps"), "stairs"),
    ("a-posts", "Post holes for ropes", K["hatnub"] + 1.4, sc_end("ramps"), "posts"),
    ("a-gallery", "GRAND GALLERY", K["gallery"], sc_end("inside"), "gallery"),
    ("a-king", "KING'S CHAMBER", K["king"], sc_end("inside"), "king"),
    ("a-relieving", "5 RELIEVING CHAMBERS", K["relieving"], sc_end("inside"), "relieving"),
    ("a-tura", "Tura limestone casing", K["tura"] + 0.4, K["stripped"] - 0.2, "tura"),
]
anchdivs = "\n".join(f'      <div id="{i}" class="anchor clip" data-anchor="{a}" data-start="{s}" data-duration="{round(e - s, 2)}" data-track-index="4"><span>{esc(x)}</span></div>' for i, x, s, e, a in anch)

html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/gsap.min.js"></script>
    <script src="assets/three.module.min.js" type="module"></script>
    <style>
      :root {{ --cream: #f2e3bf; --ink: #1d140e; --tan: #c79c62; --fire: #e2632b; --gold: #ffe066; --font: "Archivo Black", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
      #gl {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
      .vig {{ position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(20,12,6,0.5) 100%); }}
      .bars {{ position: absolute; left: 0; right: 0; height: 0; background: #000; }}
      .sub {{ position: absolute; left: 260px; right: 260px; bottom: 70px; text-align: center; }}
      .sub span {{ display: inline-block; font-family: var(--font); font-size: 44px; line-height: 1.2; color: #fff; background: rgba(20,12,6,0.72); padding: 8px 22px 10px; border-radius: 10px; }}
      .chapter {{ position: absolute; left: 80px; top: 70px; }}
      .chapter span {{ display: inline-block; font-family: var(--font); font-size: 34px; letter-spacing: 3px; color: var(--ink); background: var(--gold); padding: 8px 20px; border-radius: 8px; box-shadow: 0 6px 0 var(--ink); }}
      .anchor {{ position: absolute; left: 0; top: 0; transform: translate(-50%, -100%); }}
      .anchor span {{ display: block; font-family: var(--font); font-size: 30px; color: var(--ink); background: var(--cream); border: 5px solid var(--ink); border-radius: 12px; padding: 6px 16px; white-space: nowrap; box-shadow: 0 6px 0 var(--ink); }}
      .anchor::after {{ content: ""; position: absolute; left: 50%; bottom: -34px; width: 6px; height: 30px; margin-left: -3px; background: var(--ink); }}
      .big {{ position: absolute; left: 0; right: 0; text-align: center; font-family: var(--font); color: var(--gold); -webkit-text-stroke: 16px var(--ink); paint-order: stroke fill; line-height: 1; }}
      .big small {{ display: block; font-size: 46px; color: var(--cream); margin-top: 10px; letter-spacing: 4px; }}
      .card {{ position: absolute; font-family: var(--font); color: var(--ink); background: var(--cream); border: 6px solid var(--ink); border-radius: 18px; box-shadow: 0 10px 0 var(--ink); padding: 22px 28px; }}
      .card h3 {{ font-size: 34px; letter-spacing: 2px; }} .card p {{ font-size: 26px; margin-top: 8px; font-family: Georgia, serif; font-style: italic; }}
      .bar {{ position: absolute; height: 54px; border: 5px solid var(--ink); border-radius: 10px; box-shadow: 0 6px 0 var(--ink); }}
      .barlbl {{ position: absolute; font-family: var(--font); font-size: 30px; color: var(--cream); -webkit-text-stroke: 8px var(--ink); paint-order: stroke fill; }}
      #flash {{ position: absolute; inset: 0; background: var(--cream); opacity: 0; pointer-events: none; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1920" data-height="1080">
      <canvas id="gl" class="clip" data-start="0" data-duration="{END}" data-track-index="0" width="1920" height="1080"></canvas>
      <div class="vig"></div>

      <div id="blocks" class="big clip" data-start="{K['blocks']}" data-duration="{round(K['title'] - K['blocks'], 2)}" data-track-index="3" style="top: 230px; font-size: 150px;"><span id="blocksN">0</span><small>BLOCKS OF STONE</small></div>
      <div id="title" class="big clip" data-start="{K['title']}" data-duration="{round(sc_end('hook') - K['title'] + 0.2, 2)}" data-track-index="3" style="top: 250px; font-size: 120px; color: var(--cream);">THE GREAT PYRAMID<small style="color: var(--gold);">HOW WAS IT BUILT?</small></div>

      <div id="hbar" class="clip" data-start="{K['h146']}" data-duration="{round(sc_end('scale') - K['h146'], 2)}" data-track-index="3">
        <div id="hline" style="position:absolute; left: 1540px; bottom: 286px; width: 12px; height: 520px; background: var(--gold); border: 4px solid var(--ink); transform-origin: 50% 100%;"></div>
        <div class="big" style="left: 1580px; right: auto; top: 470px; font-size: 96px; text-align: left;"><span id="hN">0</span> m<small style="font-size: 30px; text-align:left;">ORIGINAL HEIGHT</small></div>
      </div>
      <div id="yearsCard" class="card clip" data-start="{K['years']}" data-duration="{round(sc_end('scale') - K['years'], 2)}" data-track-index="4" style="left: 120px; top: 200px;"><h3>TALLEST STRUCTURE ON EARTH</h3><p>for more than <b id="yN">0</b> years</p></div>

      <div id="nileMap" class="card clip" data-start="{K['aswan'] - 0.3}" data-duration="{round(K['merer'] - K['aswan'], 2)}" data-track-index="4" style="left: 1450px; top: 150px; width: 360px; padding: 18px;">
        <svg viewBox="0 0 300 420" width="300" height="420" data-layout-allow-overflow>
          <path id="nilePath" d="M150 400 C 120 330, 190 290, 160 220 S 120 120, 150 40" fill="none" stroke="#2f6a6e" stroke-width="14" stroke-linecap="round" />
          <circle cx="150" cy="40" r="14" fill="#e2632b" stroke="#1d140e" stroke-width="5" /><circle cx="150" cy="400" r="14" fill="#e2632b" stroke="#1d140e" stroke-width="5" />
          <text x="175" y="50" font-family="Archivo Black" font-size="28" fill="#1d140e">GIZA</text>
          <text x="175" y="410" font-family="Archivo Black" font-size="28" fill="#1d140e">ASWAN</text>
          <text x="20" y="235" font-family="Archivo Black" font-size="34" fill="#e2632b">900+ km</text>
        </svg>
      </div>
      <div id="merer" class="card clip" data-start="{K['merer']}" data-duration="{round(sc_end('nile') - K['merer'], 2)}" data-track-index="4" style="left: 120px; top: 200px; max-width: 560px;"><h3>DIARY OF MERER</h3><p>Found in 2013 at Wadi al-Jarf: a logbook of boats carrying limestone from Tura to Giza.</p></div>

      <div id="force" class="clip" data-start="{K['wetsand']:.2f}" data-duration="{round(sc_end('sledge') - K['wetsand'], 2)}" data-track-index="4">
        <div class="barlbl" style="left: 1140px; top: 170px;">PULLING FORCE</div>
        <div class="barlbl" style="left: 1140px; top: 242px; font-size: 26px;">DRY</div>
        <div id="fDry" class="bar" style="left: 1240px; top: 230px; width: 560px; background: var(--fire);"></div>
        <div class="barlbl" style="left: 1140px; top: 322px; font-size: 26px;">WET</div>
        <div id="fWet" class="bar" style="left: 1240px; top: 310px; width: 560px; background: #2f8a8e;"></div>
      </div>
      <div id="hatnub" class="card clip" data-start="{K['ramp2018']}" data-duration="{round(sc_end('ramps') - K['ramp2018'], 2)}" data-track-index="4" style="left: 120px; top: 200px;"><h3>HATNUB QUARRY · 2018</h3><p>A 4,500-year-old haul ramp</p></div>
      <div id="beams" class="card clip" data-start="{K['beams']}" data-duration="{round(sc_end('inside') - K['beams'], 2)}" data-track-index="4" style="left: 120px; top: 200px;"><h3>GRANITE BEAMS</h3><p>up to 80 tonnes each</p></div>
      <div id="age" class="big clip" data-start="{K['standing']}" data-duration="{round(END - K['standing'], 2)}" data-track-index="3" style="top: 190px; font-size: 130px;"><span id="ageN">0</span><small>YEARS AND STILL STANDING</small></div>

{anchdivs}
{chapdivs}
{subdivs}
      <div id="flash"></div>
{voices}
      <audio id="bed" class="clip" data-start="0" data-duration="{END}" data-track-index="9" src="assets/audio/bed.wav"></audio>
    </div>

    <script>
      window.TIMING = {json.dumps(timing)};
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const K = window.TIMING.k;
      const pop = (sel, at) => tl.from(sel, {{ scale: 0.5, opacity: 0, duration: 0.3, ease: "back.out(2.4)" }}, at);
      const SUBS = {json.dumps([[s["start"], s["end"], s["text"]] for s in subs])};
      const subEl = document.getElementById("subText");
      const showSub = (t) => {{ const s = SUBS.find((x) => t >= x[0] && t < x[1]); subEl.textContent = s ? s[2] : ""; subEl.style.visibility = s ? "visible" : "hidden"; }};
      const clock = {{ t: 0 }};
      tl.to(clock, {{ t: {END}, duration: {END}, ease: "none", onUpdate: () => showSub(clock.t) }}, 0);
      document.querySelectorAll(".chapter span").forEach((el) => {{ const s = parseFloat(el.parentNode.dataset.start); tl.from(el, {{ x: -60, opacity: 0, duration: 0.35, ease: "back.out(2)" }}, s); tl.to(el, {{ opacity: 0, duration: 0.3 }}, s + 2.9); }});
      document.querySelectorAll(".anchor span").forEach((el) => pop(el, parseFloat(el.parentNode.dataset.start)));
      document.querySelectorAll(".card").forEach((el) => tl.from(el, {{ y: -30, opacity: 0, duration: 0.35, ease: "back.out(2)" }}, parseFloat(el.dataset.start)));
      const count = (id, to, at, d, fmt) => {{ const o = {{ v: 0 }}; tl.to(o, {{ v: to, duration: d, ease: "power2.out", onUpdate: () => (document.getElementById(id).textContent = fmt(o.v)) }}, at); }};
      const n0 = (v) => Math.round(v).toLocaleString("en-US");
      pop("#blocks", K.blocks); count("blocksN", 2300000, K.blocks, 1.4, (v) => n0(Math.round(v / 1000) * 1000));
      pop("#title", K.title);
      tl.from("#hline", {{ scaleY: 0, duration: 1.2, ease: "power2.out" }}, K.h146); count("hN", 146, K.h146, 1.2, n0);
      count("yN", 3700, K.years, 1.4, (v) => n0(Math.round(v / 100) * 100));
      tl.fromTo("#nilePath", {{ strokeDasharray: "520 520", strokeDashoffset: 520 }}, {{ strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", immediateRender: false }}, K.aswan);
      tl.from(["#fDry", "#fWet"], {{ width: 0, duration: 0.8, ease: "power2.out", stagger: 0.15 }}, K.wetsand);
      tl.to("#fWet", {{ width: 280, duration: 0.8, ease: "power2.inOut" }}, K.half - 0.6);
      pop("#age", K.standing); count("ageN", 4600, K.standing, 1.6, (v) => n0(Math.round(v / 100) * 100));
      window.TIMING.scenes.slice(1).forEach((s) => tl.fromTo("#flash", {{ opacity: 0.5 }}, {{ opacity: 0, duration: 0.3, ease: "power2.out", immediateRender: false }}, s.start));
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module">
      import {{ grain }} from "./assets/stone-kit.js";
      import "./assets/scenes.js";
      grain(document.getElementById("flash").parentNode.appendChild(document.createElement("div")), window.__timelines["main"], {END}, {{ opacity: 0.06, still: true }});
    </script>
  </body>
</html>
"""
(HERE / "hf/index.html").write_text(html)
print("END", END, "subs", len(subs))
for s in scenes: print(s)
print(json.dumps(K))
