"""Writes audio/sounddesign.json for the real-sound mixer from timing.json (word-timed anchors), so every sound sits on its picture event.
All recordings are CC0 (Freesound, manifests in audio/assets/manifests). Run: python3 sound.py && python -I <real-sound>/scripts/mix.py --root ."""
import json, pathlib, glob
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); K = T["k"]; END = T["end"]
F = lambda pre: glob.glob(str(HERE / f"audio/assets/{pre}_*"))[0].split(str(HERE) + "/")[1]
k = lambda n, d: K.get(n, d)
samples = {
 "chip":     {"file": F("foley/fs-524312"), "start": 0.0, "end": 1.2, "norm_peak_db": -6, "fade_out": 0.4, "eq": {"hp": 120}},
 "sparkle":  {"file": F("magic/fs-880771"), "start": 0.0, "end": 2.4, "norm_peak_db": -8, "fade_out": 0.6, "eq": {"hp": 400}},
 "celesta":  {"file": F("magic/fs-879801"), "start": 0.0, "end": 1.95, "norm_peak_db": -8, "fade_out": 0.4},
 "splash":   {"file": F("foley/fs-467902"), "start": 9.5, "end": 12.5, "norm_peak_db": -6, "fade_in": 0.05, "fade_out": 0.8, "eq": {"hp": 100}},
 "gulls":    {"file": F("birds/fs-510917"), "start": 0.9, "end": 6.5, "norm_peak_db": -8, "fade_out": 0.6, "eq": {"hp": 300}},
 "gull1":    {"file": F("birds/fs-263786"), "start": 0.0, "end": 0.4, "norm_peak_db": -8},
 "peck":     {"file": F("foley/fs-435841"), "start": 0.0, "end": 0.18, "norm_peak_db": -12, "fade_out": 0.05, "eq": {"hp": 800}},
 "crack":    {"file": F("foley/fs-884959"), "start": 3.3, "end": 5.3, "norm_peak_db": -7, "qa_ok": "the crack is the beat of the line", "fade_in": 0.01, "fade_out": 0.6, "eq": {"hp": 80}},
 "laugh":    {"file": F("voices/fs-546687"), "start": 0.0, "end": 5.0, "norm_peak_db": -6, "fade_out": 1.0, "eq": {"hp": 150, "lp": 9000}},
 "laugh2":   {"file": F("voices/fs-482830"), "start": 7.5, "end": 12.0, "norm_peak_db": -6, "fade_in": 0.2, "fade_out": 1.0, "eq": {"hp": 150, "lp": 9000}},
 "tick":     {"file": F("mech/fs-405248"), "start": 0.0, "end": 0.17, "norm_peak_db": -10, "eq": {"hp": 600}},
 "zap":      {"file": F("impacts/fs-826215"), "start": 0.0, "end": 1.6, "norm_peak_db": -6, "fade_out": 0.6, "eq": {"hp": 40}},
 "beep":     {"file": F("tech/fs-883510"), "start": 0.0, "end": 0.31, "norm_peak_db": -16, "eq": {"hp": 500, "lp": 5000, "highshelf": [3000, -8]}},
 "crank":    {"file": F("mech/fs-438347"), "start": 9.133, "end": 10.3, "mono": True, "norm_peak_db": -11, "fade_in": 0.02, "fade_out": 0.2, "eq": {"hp": 200, "lp": 6000}},
 "bell":     {"file": F("bell/fs-452379"), "start": 0.0, "end": 1.9, "norm_peak_db": -12, "fade_out": 0.6, "eq": {"hp": 300, "highshelf": [3000, -10]}},
 "boom":     {"file": F("impacts/fs-845165"), "start": 0.0, "end": 3.5, "norm_peak_db": -5, "fade_out": 1.5, "eq": {"hp": 30}},
 "bikebell": {"file": F("bell/fs-467297"), "start": 2.2, "end": 3.6, "norm_peak_db": -8, "fade_out": 0.3, "eq": {"hp": 400}},
 "freewheel": {"file": F("bike/fs-494328"), "start": 0.4, "end": 4.4, "norm_peak_db": -9, "fade_in": 0.05, "fade_out": 0.4, "eq": {"hp": 300}},
 "whoosh":   {"file": F("motion/fs-794818"), "start": 5.375, "end": 6.19, "norm_peak_db": -12, "fade_in": 0.05, "fade_out": 0.2, "eq": {"hp": 200, "lp": 9000}},
 "slab":     {"file": F("foley/fs-700537"), "start": 0.3, "end": 1.85, "norm_peak_db": -8, "fade_out": 0.4, "eq": {"hp": 60, "lp": 5000}},
 "rumble":   {"file": F("impacts/fs-856174"), "start": 0.0, "end": 3.5, "norm_peak_db": -8, "fade_out": 1.2, "eq": {"hp": 30}},
 "ding":     {"file": F("bell/fs-173932"), "start": 0.35, "end": 2.2, "norm_peak_db": -10, "fade_out": 0.6, "eq": {"hp": 300}},
}
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": round(t, 3), "gain_db": g, "pan": pan, "align": align})
at("chip", k("hook.gears", 3.17) - 0.05, -2); at("sparkle", k("hook.gears", 3.17) + 0.15, -6, 0.2)
at("splash", k("boat.statues", 8.5) - 0.35, -3, 0.3); P.append({"sample": "gulls", "at": round(K["boat"] + 0.3, 3), "gain_db": -6, "pan": -0.4, "align": "start"}); at("gull1", K["boat_2"] + 0.2, -6, -0.3); at("gull1", K["boat_2"] + 1.9, -8, -0.3)
for i in range(4): at("peck", K["boat_2"] + 0.86 + i * 0.22, -2, -0.2)
at("crack", k("crack.cracked", 12.0) - 0.02, -1); at("laugh", K["laugh"] + 0.1, -4); at("laugh2", K["laugh_2"] + 0.4, -12, 0.3)
t = K["shelf"] + 0.3
while t < K["scan"] - 0.2: at("tick", t, -6, 0.15); t += 0.14
at("zap", k("scan.xrays", 22.6), -3); at("beep", k("scan.2005", 23.9), -4, 0.3); at("beep", k("scan.2005", 23.9) + 0.35, -6, 0.3); at("sparkle", K["scan_2"] + 0.05, -4); at("celesta", k("scan.manual", 28.3), -4)
at("crank", k("sky.turn", 31.9) + 0.05, -3, 0.3); at("crank", k("sky.turn", 31.9) + 1.15, -5, 0.3); at("bell", k("sky.eclipses", 35.3), -3, 0.1); at("boom", k("sky.eclipses", 35.3) + 0.85, -5)
at("bikebell", K["bike"] + 0.35, -2, -0.2); at("freewheel", k("bike.turn", 38.0) + 0.2, -2, 0.1)
at("crank", k("bike.handle", 44.3), -4, 0.2); at("whoosh", k("bike.whole", 45.0) - 0.1, -4, 0.0, "peak")
for i, dt in enumerate([0.6, 1.1, 1.6]): at("slab", K["end"] + dt + 0.35, -2 - i, [-0.4, 0.4, 0][i]); at("rumble", K["end"] + 1.0, -8)
at("ding", END - 1.65, -4)
# soft whooshes on the place changes (the cross-dissolves)
for n in ["boat", "crack", "shelf", "scan", "sky", "bike", "bike_2", "end", "end_2"]: at("whoosh", K[n] + 0.05, -12, 0.0, "peak")
at("whoosh", k("bike.handle", 44.3) + 0.05, -12, 0.0, "peak"); at("whoosh", k("end.just", 51.1) + 0.05, -12, 0.0, "peak")

amb = []
def bed(name, pre, a, b, s0, s1, g, eq=None, w=0.9): amb.append({"name": name, "file": F(pre), "src_start": s0, "src_end": s1, "at": round(a, 3), "until": round(b, 3), "fade_in": 0.35, "fade_out": 0.45, "gain_db": g, "width": w, **({"eq": eq} if eq else {})})
bed("am.under", "ambience/fs-482167", 0, K["boat"] + 0.4, 10, 60, -6, {"hp": 40, "lp": 4000}); bed("am.bubbles", "bubbles/fs-490661", 0, K["boat"] + 0.3, 4, 30, -10, {"hp": 80, "lp": 7000}, 0.6)
bed("am.waves", "ambience/fs-360631", K["boat"], K["crack"] + 0.4, 20, 70, 4, {"hp": 60})
bed("am.room", "ambience/fs-795968", K["crack"], K["shelf"] + 0.3, 30, 120, 6, {"hp": 60}); bed("am.museum", "ambience/fs-795968", K["shelf"], K["scan"] + 0.3, 150, 200, 4, {"hp": 60})
bed("am.hum", "tech/fs-426057", K["scan"], K["sky"] + 0.3, 5, 60, -2, {"hp": 60, "lp": 6000})
bed("am.court", "ambience/fs-641191", K["sky"], K["bike_2"] + 0.3, 30, 120, -14, {"hp": 120}); bed("am.court2", "ambience/fs-641191", k("bike.handle", 44.3), K["end_2"] + 0.3, 130, 200, -14, {"hp": 120})
bed("am.clock", "mech/fs-698991", K["bike_2"], k("bike.handle", 44.3) + 0.3, 1, 20, -2, {"hp": 150}); bed("am.room2", "ambience/fs-795968", K["end_2"], k("end.just", 51.1) + 0.3, 30, 60, 6, {"hp": 60})
bed("am.court3", "ambience/fs-641191", k("end.just", 51.1), END, 220, 260, -14, {"hp": 120})
design = {"_doc": "They Called It Impossible (Antikythera story cut): real CC0 recordings placed on word-timed picture events (sound.py writes this file). The narration is mixed on top afterwards; music sits about 25 LU under it.",
  "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": F("music/fs-666720"), "src_bpm": 120, "target_bpm": 120, "stretch": "none", "gain_db": -14, "eq": {"hp": 40},
            "segments": [{"label": "jolly bed, whole film", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.2, "fade_out": 0.05, "tail_fade": 1.6}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -4.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements,", len(amb), "beds")
