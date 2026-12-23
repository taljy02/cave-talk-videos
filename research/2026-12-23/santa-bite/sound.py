"""Writes audio/sounddesign.json for the real-sound mixer: earshot effects on each shot (timing.json), CC0 room tone, a synthesised public-domain music bed (mk_bed.py).
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root . --trace out/qa/trace.json"""
import json, pathlib, wave, contextlib
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]
SH = {c: (a, b) for c, a, b, l in T["shots"]}
def C(n, f=0.0): a, b = SH[n]; return round(a + f * (b - a), 3)
def length(f):
    with contextlib.closing(wave.open(str(HERE / f))) as w: return w.getnframes() / w.getframerate()
E = lambda n: f"audio/assets/earshot/{n}.wav"
def smp(n, peak=-10, end=None, **o): f = E(n); return {"file": f, "start": 0.0, "end": round(end or length(f), 3), "norm_peak_db": peak, **o}
samples = {n: smp(n) for n in ["fwip", "ping", "whoosh", "cloth", "beep", "tick", "zip", "swoosh", "ding", "boing", "boom", "poof", "pop", "sting", "thud", "whack", "slap", "impact", "flutter", "stretch"]}
samples["buzz"] = smp("buzz", -12, fade_in=0.05, fade_out=0.3, eq={"hp": 300})
samples["buzzshort"] = smp("buzz", -12, 1.4, fade_in=0.03, fade_out=0.3, eq={"hp": 300})
samples["buzzlow"] = smp("buzz", -14, 1.8, fade_in=0.1, fade_out=0.4, eq={"hp": 140, "lp": 1800})
samples["window"] = smp("window_slide", -8, 1.6, fade_out=0.3); samples["reveal"] = smp("reveal", -8, 2.0, fade_out=0.8)
samples["snore"] = smp("snore", -12, fade_out=0.3); samples["sparkle"] = smp("magic_sparkle_chime", -8, 2.5, fade_out=0.8)
samples["riser"] = {**smp("riser", -12, 3.4, fade_in=0.3, fade_out=0.03), "start": 2.0}
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": round(t, 3), "gain_db": g, "pan": pan, "align": align})
L = lambda n, lt: C(n, lt / 2)  # lt = the 0..2 clock used in scenes.js
# 1 hook: two layered buzzes, close and annoying, then she zips off
at("buzz", L(1, 0), -3, 0.35, "start"); at("buzzlow", L(1, 0.1), -6, -0.1, "start"); at("zip", L(1, 1.7), -8, 0.1)
# 2 loops past his ear: the buzz sweeps across, a whoosh per pass, eyes pop open
at("buzz", L(2, 0), -2, -0.6, "start"); at("buzzshort", L(2, 0.7), -5, 0.6, "start"); at("swoosh", L(2, 0.35), -8, -0.5); at("pop", L(2, 0.6), -4); at("swoosh", L(2, 1.3), -9, 0.5)
# 3 blanket: grab, yank, balloon, slap down; she is blown away
at("cloth", L(3, 0.1), -8); at("fwip", L(3, 0.42), 0); at("flutter", L(3, 0.65), -1); at("cloth", L(3, 0.85), -4); at("poof", L(3, 1.02), -3); at("thud", L(3, 1.02), -9); at("zip", L(3, 0.6), -7, 0.6); at("buzzshort", L(3, 1.1), -14, 0.6, "start")
# 4 creeping down the breath trail: pings closing in, buzz getting nearer
at("buzzshort", L(4, 0), -12, 0.5, "start"); at("buzzlow", L(4, 0.8), -7, 0.1, "start"); [at("ping", L(4, x), g, 0.2) for x, g in ((0.15, -15), (0.75, -13), (1.2, -11), (1.5, -10), (1.72, -9))]
# 5 peek, tiny feet on his nose; whip to the window: it flies open, Santa pops up (reveal), hops in and lands
at("cloth", L(5, 0.1), -9); at("tick", L(5, 0.5), -3); at("whoosh", L(5, 0.9), -2); at("window", L(5, 0.93), -2, 0.2, "start"); at("reveal", L(5, 1.18), -5); at("swoosh", L(5, 1.65), -6, 0.1); at("thud", L(5, 1.86), 0); at("boom", L(5, 1.86), -10)
# 6 the slow head turn (creaky stretch), SNAP shut, fake snore
at("riser", L(6, 0.42), -10, 0.2, "start"); at("snore", L(6, 1.42), -6, -0.35, "start"); at("slap", L(6, 1.02), -6, -0.3); at("boing", L(6, 1.08), -9, -0.3)
# 7 POV: whip round, lock-on beeps, dive
at("buzzlow", L(7, 0), -6, 0, "start"); at("whoosh", L(7, 0.5), -3); at("beep", L(7, 0.8), -9); at("beep", L(7, 1.05), -5); at("beep", L(7, 1.15), -5); at("zip", L(7, 1.55), -2); at("buzz", L(7, 1.2), -2, 0, "start")
# 8 lands (tick)... silence... JAB, impact; eyes cross (two little pops); balloon swell and magic sparkle
at("swoosh", L(8, 0.12), -8, -0.4); at("tick", L(8, 0.36), -2); at("impact", L(8, 0.72), 0); at("sting", L(8, 0.72), -3); at("boom", L(8, 0.72), -4); at("boing", L(8, 0.9), -6); at("pop", L(8, 0.95), -9, -0.2); at("pop", L(8, 1.02), -9, 0.2)
at("stretch", L(8, 1.27), -8); at("boom", L(8, 1.32), -9); at("sparkle", L(8, 1.28), 0, 0, "start"); at("ding", L(8, 1.34), -5)
# 9 proud point, badge stamp, footsteps to the window
at("ding", L(9, 0.38), -6); at("whack", L(9, 0.38), -12); [at("thud", L(9, x), -10, p) for x, p in ((1.15, 0.0), (1.5, 0.2), (1.85, 0.35))]; at("buzzshort", L(9, 0.4), -14, -0.4, "start"); at("swoosh", L(9, 1.1), -11, 0.2)
# 10 she drops onto the bow, both snore
at("buzzshort", L(10, 0), -13, 0.2, "start"); at("poof", L(10, 0.42), -6, 0.15); at("ding", L(10, 0.5), -13); at("snore", L(10, 0.95), -5, -0.15, "start")
amb = [{"name": "am.room", "file": "audio/assets/ambience/fs-427851_empty-room-tone-4-large-room-background-.mp3", "src_start": 5, "src_end": 5 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -8, "width": 0.8, "eq": {"hp": 60}}]
design = {"_doc": "The Mosquito That Fired Rudolph: earshot effects + CC0 room tone on each shot (sound.py writes this file). Narration is mixed in mux.", "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": "audio/assets/music/bed.wav", "src_bpm": 100, "target_bpm": 100, "stretch": "none", "gain_db": -9, "eq": {"hp": 40}, "segments": [{"label": "Jingle Bells (public domain), synthesised by mk_bed.py: sneaky pizzicato, silence, bells", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.1, "fade_out": 0.05, "tail_fade": 0.3}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio").mkdir(exist_ok=True); (HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements")
