"""Builds hf/index.html (1080x1920 Short) for "The Obelisk They Never Moved" from script.json.
Lessons applied (research/reference/segmentzero-study.md): claim on frame 0, one mystery, a new shot every 2-4 s,
captions 1-2 words at a time with the key word in yellow, big number cards, whip-blur cuts, comment question at the end."""
import json, re, subprocess, pathlib

HERE = pathlib.Path(__file__).parent
AUD = HERE / "hf/assets/audio"
LEAD, GAP_LINE, GAP_SCENE, TAIL = 0.25, 0.25, 0.45, 2.2
KEY = {"tonnes", "never", "bedrock", "harder", "stone,", "forty-two", "metres", "cracked.", "away,", "still", "yes", "no?", "thousand"}

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))

S = json.loads((HERE / "script.json").read_text())
t = LEAD; scenes = []; lines = []; words = []
for si, sc in enumerate(S["scenes"]):
    if si: t += GAP_SCENE
    s0 = t
    for li, text in enumerate(sc["lines"]):
        if li: t += GAP_LINE
        f = AUD / f"{sc['id']}_{li + 1}.wav"; d = dur(f)
        lines.append({"scene": sc["id"], "i": li, "start": round(t, 3), "dur": round(d, 3), "text": text, "file": f.name})
        # word timing: proportional by characters (+2 per word for the gap), voice starts ~0.08 s into the file
        ws = text.split(); w8 = [len(w) + 2 for w in ws]; tot = sum(w8); acc = 0
        for w, k in zip(ws, w8):
            words.append([round(t + 0.08 + (d - 0.15) * acc / tot, 2), w]); acc += k
        t += d
    scenes.append({"id": sc["id"], "start": round(s0 - (0.2 if si else LEAD), 3)})
END = round(t + TAIL, 2)
for i, sc in enumerate(scenes):
    sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else END
    sc["start"] = max(0, sc["start"])

# captions: pairs of short words, single long words; each shown until the next starts (gaps > 0.4 s go blank)
ASK = next(l['start'] for l in lines if l['scene'] == 'today' and l['i'] == 1)
caps = []; i = 0
while i < len(words):
    st_, w = words[i]; grp = [w]
    if i + 1 < len(words) and len(w) + len(words[i + 1][1]) <= 11 and not re.search(r"[.?,]$", w): grp.append(words[i + 1][1]); i += 1
    i += 1
    caps.append([st_, " ".join(grp)])
for k, c in enumerate(caps):
    nxt = caps[k + 1][0] if k + 1 < len(caps) else END - 1.2
    if c[0] >= ASK: c[0] = END + 1  # the YES/NO card replaces captions on the last line
    c.append(round(min(nxt, c[0] + 1.1) if nxt - c[0] > 1.4 else nxt, 2))
def capHTML(txt):
    return " ".join(f'<b class="y">{w}</b>' if w.lower() in KEY else w for w in txt.split())

def line(sid, i): return next(l for l in lines if l["scene"] == sid and l["i"] == i)
def word(sid, i, w):
    l = line(sid, i); k = l["text"].find(w); assert k >= 0, (sid, i, w)
    return round(l["start"] + l["dur"] * k / len(l["text"]), 2)
SC = {s["id"]: s for s in scenes}
K = {"never": word("hook", 1, "never"), "years": line("carve", 0)["start"], "balls": word("carve", 1, "balls"), "drop": word("carve", 1, "dropped"),
     "m42": line("size", 0)["start"], "sides": line("size", 1)["start"], "cracked": word("crack", 0, "cracked"),
     "walked": word("leave", 0, "walked"), "today": line("today", 0)["start"], "ask": line("today", 1)["start"]}
timing = {"end": END, "scenes": scenes, "k": K}
(HERE / "timing.json").write_text(json.dumps({**timing, "lines": lines, "words": words, "caps": caps}, indent=1))
def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(l['start'])} --> {ts(l['start'] + l['dur'])}\n{l['text']}\n" for i, l in enumerate(lines)))

voices = "\n".join(f'      <audio id="vo-{l["scene"]}-{l["i"]}" class="clip" data-start="{l["start"]}" data-duration="{l["dur"]}" data-track-index="8" src="assets/audio/{l["file"]}"></audio>' for l in lines)
def card(id_, big, small, start, end, top):
    return f'      <div id="{id_}" class="num clip" data-start="{start}" data-duration="{round(end - start, 2)}" data-track-index="4" style="top:{top}px"><span class="n">{big}</span><span class="l">{small}</span></div>'
cards = "\n".join([
    card("c-tonnes", "1,090", "TONNES OF GRANITE", 0, SC["hook"]["end"], 380),
    card("c-years", "3,500", "YEARS AGO", K["years"], K["balls"] - 0.1, 380),
    card("c-42", "42 m", "LONG", K["m42"], SC["size"]["end"], 380),
    card("c-today", "TODAY", "ASWAN, EGYPT", K["today"], K["ask"], 380),
])

html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {{ --ink: #120c08; --gold: #ffd23f; --font: "Archivo Black", "Arial Black", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
      #gl {{ position: absolute; inset: 0; width: 1080px; height: 1920px; filter: saturate(1.12) contrast(1.06); }}
      .vig {{ position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,3,0.55) 100%); }}
      .glow {{ position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; background: radial-gradient(ellipse 70% 45% at 15% 8%, rgba(255,170,80,0.28), rgba(0,0,0,0) 70%); }}
      #cap {{ position: absolute; left: 130px; right: 230px; top: 1030px; text-align: center; font-family: var(--font); font-size: 96px; line-height: 1.05; color: #fff;
             -webkit-text-stroke: 14px var(--ink); paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,0.45); text-transform: lowercase; }}
      #cap .y {{ color: var(--gold); font-weight: inherit; }}
      .num {{ position: absolute; left: 0; right: 0; text-align: center; font-family: var(--font); line-height: 1; }}
      .num .n {{ display: block; font-size: 170px; color: var(--gold); -webkit-text-stroke: 18px var(--ink); paint-order: stroke fill; text-shadow: 0 12px 0 rgba(0,0,0,0.4); }}
      .num .l {{ display: block; margin-top: 6px; font-size: 44px; letter-spacing: 4px; color: #fff; -webkit-text-stroke: 10px var(--ink); paint-order: stroke fill; }}
      .mark {{ position: absolute; left: 0; right: 0; top: 200px; text-align: center; font-family: var(--font); font-size: 30px; letter-spacing: 6px; color: #fff; -webkit-text-stroke: 6px var(--ink); paint-order: stroke fill; }}
      .src {{ position: absolute; left: 140px; right: 140px; top: 640px; text-align: center; font-family: Georgia, serif; font-style: italic; font-size: 30px; color: #fff; -webkit-text-stroke: 6px var(--ink); paint-order: stroke fill; }}
      #ask {{ position: absolute; left: 130px; right: 230px; top: 1000px; }}
      #ask .q {{ font-family: var(--font); font-size: 56px; line-height: 1.1; text-align: center; color: #fff; -webkit-text-stroke: 10px var(--ink); paint-order: stroke fill; margin-bottom: 26px; }}
      #ask .box {{ display: flex; gap: 24px; justify-content: center; }}
      #ask .box span {{ font-family: var(--font); font-size: 64px; padding: 10px 44px; border-radius: 24px; border: 8px solid var(--ink); box-shadow: 0 10px 0 var(--ink); }}
      #crackline {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; pointer-events: none; }}
      #flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
      <canvas id="gl" data-layout-allow-overflow class="clip" data-start="0" data-duration="{END}" data-track-index="0" width="1080" height="1920"></canvas>
      <div class="glow"></div>
      <div class="vig"></div>
{cards}
      <div id="measure" class="clip" data-start="{K['m42']}" data-duration="{round(SC['size']['end'] - K['m42'], 2)}" data-track-index="4">
        <div id="mline" style="position:absolute; height: 14px; background: var(--gold); border: 4px solid var(--ink); border-radius: 7px; transform-origin: 0 50%;"></div>
      </div>
      <div id="ask" class="clip" data-start="{K['ask']}" data-duration="{round(END - K['ask'], 2)}" data-track-index="5">
        <div class="q">WOULD YOU KEEP GOING?</div>
        <div class="box"><span style="background:#7ee081">YES</span><span style="background:#ff7a5c">NO</span></div>
      </div>
      <div id="src" class="src clip" data-start="{K['today']}" data-duration="{round(END - K['today'], 2)}" data-track-index="5">Unfinished obelisk · Hatshepsut's reign, c. 1479–1458 BC</div>
      <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
      <div id="flash"></div>
{voices}
      <audio id="bed" class="clip" data-start="0" data-duration="{END}" data-track-index="9" src="assets/audio/bed.wav"></audio>
    </div>

    <script>
      window.TIMING = {json.dumps(timing)};
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const K = window.TIMING.k;
      const CAPS = {json.dumps([[c[0], c[2], capHTML(c[1])] for c in caps])};
      const capEl = document.getElementById("cap"); let lastCap = null;
      const clock = {{ t: 0 }};
      tl.to(clock, {{ t: {END}, duration: {END}, ease: "none", onUpdate: () => {{
        const t = clock.t, c = CAPS.find((x) => t >= x[0] && t < x[1]);
        if (c !== lastCap) {{ capEl.innerHTML = c ? c[2] : ""; lastCap = c; }}
        // pop: each caption starts 12% bigger and settles in 0.12 s (pure function of t, so seeking is exact)
        const k = c ? Math.min(1, (t - c[0]) / 0.12) : 1; capEl.style.transform = `scale(${{1.12 - 0.12 * k}})`;
      }} }}, 0);
      document.querySelectorAll(".num").forEach((el) => {{ const s = parseFloat(el.dataset.start);
        if (s > 0) tl.from(el, {{ scale: 0.4, opacity: 0, duration: 0.3, ease: "back.out(2.6)" }}, s); }});
      tl.from("#ask", {{ y: 80, opacity: 0, duration: 0.35, ease: "back.out(2)" }}, K.ask);
      tl.from("#ask .box span", {{ scale: 0.5, duration: 0.3, ease: "back.out(3)", stagger: 0.12 }}, K.ask + 0.2);
      tl.from("#src", {{ opacity: 0, duration: 0.4 }}, K.today + 0.3);
      // whip-blur cuts: the canvas smears sideways for 0.3 s around every scene change (scenes.js adds a matching camera yaw)
      window.TIMING.scenes.slice(1).forEach((s) => {{
        tl.fromTo("#gl", {{ filter: "saturate(1.12) contrast(1.06) blur(18px)", x: -40 }}, {{ filter: "saturate(1.12) contrast(1.06) blur(0px)", x: 0, duration: 0.3, ease: "power2.out", immediateRender: false }}, s.start);
      }});
      tl.fromTo("#flash", {{ opacity: 0.85 }}, {{ opacity: 0, duration: 0.25, immediateRender: false }}, K.cracked);
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module">
      import {{ grain }} from "./assets/stone-kit.js";
      import "./assets/scenes.js";
      grain(document.getElementById("root").appendChild(document.createElement("div")), window.__timelines["main"], {END}, {{ opacity: 0.05, still: true }});
    </script>
  </body>
</html>
"""
(HERE / "hf/index.html").write_text(html)
print("END", END, "caps", len(caps))
for s in scenes: print(s)
print(json.dumps(K))
