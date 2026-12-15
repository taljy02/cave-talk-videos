"""Builds hf/index.html (1080x1920, 30 fps) for "The Army Made of Rubber" from script.json + words.json.
Every cut, caption and card is timed to the narrator's real word timestamps (faster-whisper on the VoxCPM2 lines).
Standard: research/reference/production-standard.md. --half writes a 540x960 animatic page (hf/animatic.html)."""
import json, re, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent
HALF = "--half" in sys.argv
S = json.loads((HERE / "script.json").read_text()); WD = json.loads((HERE / "words.json").read_text())
LEAD, GAP, TAIL = 0.1, 0.12, 2.2
KEY = {"rubber.", "1944,", "fool", "fake", "army.", "artists,", "actors", "designers.", "eleven", "hundred", "inflatable", "laundry", "speakers", "fifteen", "miles", "real.", "twenty", "secret", "fifty", "ghost"}

def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
t = LEAD; lines = []; words = []; scenes = []
for si, sc in enumerate(S["scenes"]):
    if si: t += GAP
    for i, text in enumerate(sc["lines"]):
        name = f"{sc['id']}_{i + 1}"; f = HERE / f"hf/assets/audio/{name}.wav"; d = dur(f)
        lines.append({"scene": sc["id"], "start": round(t, 3), "dur": round(d, 3), "file": f.name, "text": text})
        for a, b, w in WD[name]: words.append([round(t + a, 3), round(t + b, 3), w, sc["id"]])
        scenes.append({"id": sc["id"], "start": round(t, 3), "end": round(t + d, 3)}); t += d
END = round(t + TAIL, 2)
def W(sid, word, which="start"):  # time of a word inside a scene's line (first match, case-insensitive, punctuation ignored)
    for a, b, w, s in words:
        if s == sid and re.sub(r"[^\w']", "", w).lower() == word.lower(): return a if which == "start" else b
    raise KeyError((sid, word))
SC = {s["id"]: s for s in scenes}
K = {f"{s}.{w.lower()}": W(s, w) for s, w in [
    ("hook", "rubber"), ("fool", "1944"), ("fool", "fool"), ("fool", "army"), ("plan", "fake"), ("artists", "artists"), ("artists", "actors"), ("artists", "set"),
    ("village", "eleven"), ("village", "inflatable"), ("village", "trucks"), ("village", "laundry"), ("sound", "speakers"), ("sound", "blasted"), ("sound", "fifteen"),
    ("recon", "air"), ("recon", "real"), ("shows", "twenty"), ("shows", "shows"), ("secret", "secret"), ("secret", "fifty"), ("ask", "ghost")]}
K["end"] = END
for s in scenes: K[s["id"]] = s["start"]; K[s["id"] + ".end"] = s["end"]
# captions: 1-2 words, key words in yellow, each held until the next starts (short holds in gaps)
caps = []; i = 0
while i < len(words):
    a, b, w, s = words[i]; grp = [w]
    if i + 1 < len(words) and words[i + 1][3] == s and len(w) + len(words[i + 1][2]) <= 11 and not re.search(r"[.?,]$", w): grp.append(words[i + 1][2]); b = words[i + 1][1]; i += 1
    i += 1; caps.append([a, b, " ".join(grp), s])
for k, c in enumerate(caps): nxt = caps[k + 1][0] if k + 1 < len(caps) else END; c[1] = round(min(nxt, c[1] + 0.45), 3)
caps = [c for c in caps if c[3] != "ask"]  # the comment card replaces captions on the last line
def capHTML(txt): return " ".join(f'<b class="y">{w}</b>' if re.sub(r"[^\w.,']", "", w).lower() in KEY else w for w in txt.split())
timing = {"end": END, "scenes": scenes, "k": K, "words": words}
(HERE / "timing.json").write_text(json.dumps(timing, indent=1))
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
(HERE / "subtitles.srt").write_text("\n".join(f"{i + 1}\n{ts(l['start'])} --> {ts(l['start'] + l['dur'])}\n{l['text']}\n" for i, l in enumerate(lines)))

SCALE = 0.5 if HALF else 1.0; Wd, Ht = int(1080 * SCALE), int(1920 * SCALE)
def card(id_, big, small, start, end, top=300, size=170):
    return f'      <div id="{id_}" class="num clip" data-start="{start:.3f}" data-duration="{end - start:.3f}" data-track-index="4" style="top:{top}px"><span class="n" style="font-size:{size}px">{big}</span><span class="l">{small}</span></div>'
cards = "\n".join([
    card("c-1944", "1944", "NORMANDY, FRANCE", K["fool.1944"] - 0.05, SC["fool"]["end"]),
    card("c-1100", "1,100", "ARTISTS, ACTORS &amp; DESIGNERS", K["village.eleven"] - 0.05, K["village.inflatable"] + 0.6),
    card("c-15", "15 MI", "HOW FAR THE SOUND CARRIED", K["sound.fifteen"] - 0.05, SC["sound"]["end"] + 0.2),
    card("c-20", "20+", "SHOWS ACROSS EUROPE", K["shows.twenty"] - 0.05, SC["shows"]["end"] + 0.2),
    card("c-1996", "1996", "DECLASSIFIED", K["secret.fifty"] - 0.05, SC["secret"]["end"] + 0.25),
])
voices = "\n".join(f'      <audio id="vo{i}" class="clip" data-start="{l["start"]}" data-duration="{l["dur"]}" data-track-index="8" src="assets/audio/{l["file"]}"></audio>' for i, l in enumerate(lines))
html = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={Wd}, height={Ht}" />
    <script type="importmap">{{ "imports": {{ "three": "./assets/three.module.min.js" }} }}</script>
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {{ --ink: #120c08; --gold: #ffd23f; --font: "Inter Display", "Inter", sans-serif; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {Wd}px; height: {Ht}px; overflow: hidden; background: var(--ink); }}
      #root {{ position: relative; width: {Wd}px; height: {Ht}px; overflow: hidden; }}
      #scale {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale({SCALE}); transform-origin: 0 0; }}
      #gl {{ position: absolute; inset: 0; width: {Wd}px; height: {Ht}px; filter: contrast(1.06) saturate(1.04); }}
      .tone {{ position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(0,80,100,0.14), rgba(0,50,70,0.08)); mix-blend-mode: soft-light; }}
      .vig {{ position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%); }}
      #cap {{ position: absolute; left: 60px; right: 60px; top: 1330px; height: 120px; display: flex; align-items: center; justify-content: center; white-space: nowrap; transform-origin: 50% 50%; font-family: var(--font); font-weight: 900; font-size: 92px; line-height: 1; letter-spacing: 1px; word-spacing: 6px; color: #fff;
             -webkit-text-stroke: 13px var(--ink); paint-order: stroke fill; text-shadow: 0 9px 0 rgba(0,0,0,0.45); text-transform: lowercase; }}
      #cap .y {{ color: var(--gold); font-weight: inherit; }}
      .num {{ position: absolute; left: 0; right: 0; text-align: center; font-family: var(--font); font-weight: 900; line-height: 1; }}
      .num .n {{ display: block; color: var(--gold); -webkit-text-stroke: 16px var(--ink); paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,0.4); }}
      .num .l {{ display: inline-block; margin-top: 14px; padding: 10px 24px; border-radius: 14px; background: rgba(18,12,8,0.82); font-size: 38px; letter-spacing: 3px; color: #fff; }}
      #ask {{ position: absolute; left: 60px; right: 60px; top: 300px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #ask .q {{ font-size: 60px; color: #fff; -webkit-text-stroke: 10px var(--ink); paint-order: stroke fill; line-height: 1.1; margin-bottom: 22px; }}
      #ask .box {{ display: inline-block; background: #fff; border-radius: 22px; padding: 16px 34px; font-size: 70px; color: var(--ink); border: 7px solid var(--ink); box-shadow: 0 10px 0 var(--ink); }}
      #ask .box b {{ color: #c0392b; }}
      #brand {{ position: absolute; left: 0; right: 0; top: 1300px; text-align: center; font-family: var(--font); font-weight: 900; }}
      #brand .pill {{ display: inline-flex; align-items: center; gap: 20px; background: #f2e3bf; color: #1d140e; border: 7px solid #1d140e; border-radius: 999px; padding: 18px 44px 18px 26px; font-size: 64px; letter-spacing: 2px; box-shadow: 0 10px 0 #1d140e; }}
      #brand .rock {{ width: 78px; height: 78px; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 35% 30%, #c79c62, #6d4f3a); border: 6px solid #1d140e; display: inline-block; }}
      #brand .sub {{ margin-top: 26px; font-size: 40px; letter-spacing: 6px; color: #ffe066; -webkit-text-stroke: 8px #1d140e; paint-order: stroke fill; }}
      #flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }}
      #recon {{ position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 0 40px rgba(10,10,8,0.85); }}
      #recon .rt {{ position: absolute; left: 70px; top: 230px; font: 700 34px 'Courier New', monospace; color: #fff; text-shadow: 0 2px 4px #000; }}
      #recon .rc {{ position: absolute; left: 70px; top: 280px; font: 700 28px 'Courier New', monospace; color: #ffd23f; }}
      #recon .x {{ position: absolute; left: 50%; top: 46%; width: 120px; height: 120px; margin: -60px; border: 4px solid rgba(255,255,255,0.85); border-radius: 50%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="{Wd}" data-height="{Ht}">
      <canvas id="gl" class="clip" data-layout-allow-overflow data-start="0" data-duration="{END}" data-track-index="0" width="{Wd}" height="{Ht}"></canvas>
      <div class="tone"></div><div class="vig"></div>
      <div id="scale">
        <div id="recon" class="clip" data-start="{SC['recon']['start'] - 0.2:.3f}" data-duration="{SC['recon']['end'] - SC['recon']['start'] + 0.4:.3f}" data-track-index="3"><div class="rt">LUFTAUFKLÄRUNG · 1944</div><div class="rc">● REC</div><div class="x"></div></div>
{cards}
        <div id="capwrap" class="clip" data-start="0" data-duration="{END}" data-track-index="6"><div id="cap"></div></div>
        <div id="ask" class="clip" data-start="{K['ask'] - 0.1:.3f}" data-duration="{END - K['ask'] + 0.1:.3f}" data-track-index="5"><div class="q">NEVER HEARD OF THIS?</div><div class="box">Comment <b>GHOST</b> 👻</div></div>
      </div>
        <div id="brand" class="clip" data-start="{SC['ask']['end'] - 0.2:.3f}" data-duration="{END - SC['ask']['end'] + 0.2:.3f}" data-track-index="7"><div class="pill"><span class="rock"></span>THE CAVE TALK</div><div class="sub">FOLLOW FOR MORE</div></div>
      <div id="flash"></div>
      <svg width="0" height="0" style="position:absolute"><filter id="whip" x="-5%" y="0" width="110%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur id="wb" stdDeviation="0 0" edgeMode="duplicate" /></filter></svg>
{voices}
      <audio id="bed" class="clip" data-start="0" data-duration="{END}" data-track-index="9" src="assets/audio/bed.wav"></audio>
    </div>
    <script>
      window.TIMING = {json.dumps({k: v for k, v in timing.items() if k != "words"})};
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      const K = window.TIMING.k;
      const CAPS = {json.dumps([[c[0], c[1], capHTML(c[2])] for c in caps])};
      const capEl = document.getElementById("cap"); let last = null; const clock = {{ t: 0 }};
      tl.to(clock, {{ t: {END}, duration: {END}, ease: "none", onUpdate: () => {{
        const t = clock.t, c = CAPS.find((x) => t >= x[0] && t < x[1]);
        if (c !== last) {{ capEl.innerHTML = c ? `<span>${{c[2]}}</span>` : ""; last = c; const w = capEl.firstChild ? capEl.firstChild.offsetWidth : 0; capEl.dataset.fit = w > 860 ? 860 / w : 1; }}
        const k = c ? Math.min(1, (t - c[0]) / 0.12) : 1, e = 1 - (1 - k) * (1 - k); capEl.style.transform = `translateY(${{(1 - e) * 14}}px) scale(${{(1.06 - 0.06 * e) * capEl.dataset.fit}})`; capEl.style.opacity = 0.4 + 0.6 * e;
      }} }}, 0);
      document.querySelectorAll(".num").forEach((el) => {{ const a = parseFloat(el.dataset.start), b = a + parseFloat(el.dataset.duration);
        tl.from(el, {{ scale: 0.3, opacity: 0, duration: 0.28, ease: "back.out(2.8)" }}, a); tl.from(el.querySelector(".l"), {{ y: -30, opacity: 0, duration: 0.25, ease: "power2.out" }}, a + 0.12);
        tl.to(el, {{ scale: 0.85, opacity: 0, duration: 0.14, ease: "power2.in" }}, b - 0.14); }});
      tl.from("#ask", {{ y: 90, opacity: 0, duration: 0.35, ease: "back.out(2)" }}, K.ask);
      tl.from("#ask .box", {{ scale: 0.5, duration: 0.3, ease: "back.out(3)" }}, K.ask + 0.25);
      tl.to("#ask .box", {{ scale: 1.06, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 3 }}, K.ask + 0.8);
      tl.from("#brand .pill", {{ y: 120, opacity: 0, duration: 0.4, ease: "back.out(2)" }}, {SC['ask']['end'] - 0.2:.3f});
      tl.from("#brand .rock", {{ rotation: -200, scale: 0.3, duration: 0.5, ease: "back.out(2)" }}, {SC['ask']['end'] - 0.1:.3f});
      tl.from("#brand .sub", {{ opacity: 0, y: 20, duration: 0.3, ease: "power2.out" }}, {SC['ask']['end'] + 0.15:.3f});
      tl.to(["#brand", "#ask"], {{ opacity: 0, duration: 0.3, ease: "power1.in" }}, {END - 0.35:.3f});
      // camera-shutter flashes in the recon shot, and the stamp slam
      [K["recon.air"] + 0.1, K["recon.real"] - 0.1].forEach((x) => tl.fromTo("#flash", {{ opacity: 0.7 }}, {{ opacity: 0, duration: 0.18, immediateRender: false }}, x));
      tl.fromTo("#flash", {{ opacity: 0.35 }}, {{ opacity: 0, duration: 0.2, immediateRender: false }}, K["secret.secret"]);
      tl.set("#flash", {{ opacity: 0 }}, 0);
      tl.to({{}}, {{ duration: 0.01 }}, {END - 0.01});
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="./assets/scenes.js"></script>
  </body>
</html>
"""
(HERE / ("hf/animatic.html" if HALF else "hf/index.html")).write_text(html)
print("END", END, "scenes", len(scenes), "caps", len(caps))
print(json.dumps(K))
