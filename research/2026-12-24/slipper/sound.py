"""Writes audio/sounddesign.json for the real-sound mixer: earshot effects on each shot (timing.json), CC0 room tone, an original synthesised music bed (mk_bed.py).
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root . --trace out/qa/trace.json"""
import json, pathlib, wave, contextlib
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]
SH = {c: (a, b) for c, a, b, l in T["shots"]}
def C(n, f=0.0): a, b = SH[n]; return round(a + f * (b - a), 3)
def length(f):
    with contextlib.closing(wave.open(str(HERE / f))) as w: return w.getnframes() / w.getframerate()
E = lambda n: f"audio/assets/earshot/{n}.wav"
def smp(n, peak=-10, end=None, **o): f = E(n); return {"file": f, "start": 0.0, "end": round(end or length(f), 3), "norm_peak_db": peak, **o}
samples = {n: smp(n) for n in ["fwip", "ping", "whoosh", "cloth", "beep", "tick", "zip", "swoosh", "ding", "boing", "boom", "poof", "pop", "sting", "thud", "whack", "slap", "snap", "click", "creak", "impact", "flutter", "stretch"]}
samples["buzz"] = smp("buzz", -12, fade_in=0.05, fade_out=0.3, eq={"hp": 300})
samples["buzzshort"] = smp("buzz", -12, 1.4, fade_in=0.03, fade_out=0.3, eq={"hp": 300})
samples["buzzlow"] = smp("buzz", -14, 1.8, fade_in=0.1, fade_out=0.4, eq={"hp": 140, "lp": 1800})
samples["window"] = smp("window_slide", -8, 1.6, fade_out=0.3); samples["reveal"] = smp("reveal", -8, 2.0, fade_out=0.8)
samples["snore"] = smp("snore", -12, 1.3, fade_out=0.3); samples["sparkle"] = smp("magic_sparkle_chime", -8, 2.5, fade_out=0.8)
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": round(t, 3), "gain_db": g, "pan": pan, "align": align})
A = lambda n, s: SH[n][0] + s  # seconds into the shot, the same clock scenes.js uses
D3 = SH[3][1] - SH[3][0]; D4 = SH[4][1] - SH[4][0]; D9 = SH[9][1] - SH[9][0]; B = T["bite"]
# 1 the slap is on frame 0; she circles; he slaps the other cheek
at("slap", A(1, 0.02), 2, 0.3); at("impact", A(1, 0.02), -4, 0.3); at("buzz", A(1, 0.2), -3, 0.4, "start"); at("swoosh", A(1, 1.3), -8, -0.3); at("slap", A(1, 1.42), 2, -0.3); at("boing", A(1, 1.5), -10); at("zip", A(1, 1.45), -10, 0.2)
# 2 switch, light, she bolts; slipper up; nothing
at("buzzshort", A(2, 0), -4, 0, "start"); at("snap", A(2, 0.36), 0, 0.3); at("zip", A(2, 0.44), -3, -0.4); at("whoosh", A(2, 0.88), -5, -0.3); at("tick", A(2, 1.35), -8); at("tick", A(2, 1.7), -8)
# 3 wall SMACK, curtain rip, under the bed
at("whoosh", A(3, 0.22), -7, 0.3); at("whack", A(3, 0.38), 0, 0.4); at("thud", A(3, 0.38), -6, 0.4); at("cloth", A(3, D3 * 0.3 + 0.12), 0, 0.1); at("flutter", A(3, D3 * 0.3 + 0.18), -3); at("thud", A(3, D3 * 0.62 + 0.15), -5, -0.3); at("cloth", A(3, D3 * 0.62 + 0.2), -5, -0.3)
# 4 scratch scratch... the slipper turns
[at("tick", A(4, x), -9, 0.3) for x in (0.1, 0.3, 0.52, 0.74, 0.95)]; at("swoosh", A(4, D4 - 0.4), -7, 0.3)
# 5 reveal: she surfs
at("ding", A(5, 0.02), -4); at("sting", A(5, 0.05), -7); at("buzzshort", A(5, 0.1), -10, 0.3, "start"); [at("whoosh", A(5, x), -8, p) for x, p in ((0.45, -0.2), (1.05, 0.4), (1.65, -0.2))]
# 6 hop to the nose: tiny landing, freeze
at("buzz", A(6, 0.4), -5, 0.3, "start"); at("tick", A(6, 1.15), 0); at("boing", A(6, 1.25), -9); at("buzzlow", A(6, 1.5), -12, 0, "start")
# 7 standoff: slow raise, lock-on
at("creak", A(7, 0.08), -9, 0.3); at("beep", A(7, 0.45), -9); at("beep", A(7, 0.7), -6); at("beep", A(7, 0.78), -6)
# 8 SMACK on his own face, birds, she drops back down... JAB on "didn't", the lump swells
at("whoosh", A(8, 0.08), -2, 0.2); at("slap", A(8, 0.16), 3); at("impact", A(8, 0.16), 1); at("boom", A(8, 0.16), -2); at("pop", A(8, 0.2), -6); at("boing", A(8, 0.42), -5); at("sparkle", A(8, 0.55), -12, 0, "start"); at("buzzshort", B - 0.6, -7, -0.2, "start"); at("sting", B, -1); at("impact", B, -4); at("stretch", B + 0.08, -4, -0.2); at("pop", B + 0.36, -6, -0.2)
# 9 click, dark, a snore... bzzz
at("click", A(9, 0.42), 0); at("snore", A(9, 0.7), -9, -0.1, "start"); at("buzz", A(9, D9 - 1.3), -2, 0.5, "start"); at("pop", A(9, D9 - 0.42), -6); at("swoosh", A(9, D9 - 0.16), -5, 0.3)
amb = [{"name": "am.room", "file": "audio/assets/ambience/fs-427851_empty-room-tone-4-large-room-background-.mp3", "src_start": 5, "src_end": 5 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -8, "width": 0.8, "eq": {"hp": 60}}]
design = {"_doc": "She Was On Your Slipper: earshot effects + CC0 room tone on each shot (sound.py writes this file). Narration is mixed in mux.", "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": "audio/assets/music/bed.wav", "src_bpm": 100, "target_bpm": 100, "stretch": "none", "gain_db": -9, "eq": {"hp": 40}, "segments": [{"label": "original bed, synthesised by mk_bed.py", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.1, "fade_out": 0.05, "tail_fade": 0.3}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio").mkdir(exist_ok=True); (HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements")
