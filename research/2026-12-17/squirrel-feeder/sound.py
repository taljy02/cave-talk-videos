"""Writes audio/sounddesign.json for the real-sound mixer from timing.json: every sound sits on its shot (same shot split as scenes.js).
Recordings are CC0 (Freesound; manifests in audio/assets/manifests); five cartoon accents are made with earshot (audio/assets/earshot).
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root ."""
import json, pathlib, glob
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]; TURNS = {t["id"]: t for t in T["turns"]}
F = lambda pre: glob.glob(str(HERE / f"audio/assets/{pre}*"))[0].split(str(HERE) + "/")[1]
def shot(tid, i):  # [start, end] of shot i (0-3) of a turn, as in scenes.js
    tr = TURNS[tid]; q = (tr["b"] - tr["a"]) / 4; return tr["a"] + i * q, tr["a"] + (i + 1) * q
samples = {
 "munch":   {"file": F("foley/fs-75166"), "start": 2.0, "end": 3.6, "norm_peak_db": -10, "fade_in": 0.03, "fade_out": 0.3, "eq": {"hp": 300}},
 "crunch":  {"file": F("foley/fs-456366"), "start": 0.2, "end": 1.4, "norm_peak_db": -10, "fade_out": 0.3, "eq": {"hp": 250}},
 "squeak":  {"file": F("foley/fs-867605"), "start": 0.0, "end": 1.6, "norm_peak_db": -12, "fade_out": 0.3, "eq": {"hp": 300, "lp": 7000}},
 "wood":    {"file": F("foley/fs-467886"), "start": 0.0, "end": 1.0, "norm_peak_db": -10, "fade_out": 0.3, "eq": {"hp": 120}},
 "whir":    {"file": F("tech/fs-841250"), "start": 2.0, "end": 14.0, "norm_peak_db": -12, "fade_in": 0.15, "fade_out": 0.4, "eq": {"hp": 150, "lp": 7000}},
 "winddown": {"file": F("tech/fs-852934"), "start": 0.0, "end": 3.0, "norm_peak_db": -12, "fade_out": 0.6, "eq": {"hp": 120, "lp": 7000}},
 "lowbat":  {"file": F("tech/fs-882939"), "start": 0.0, "end": 2.4, "norm_peak_db": -14, "fade_out": 0.2, "eq": {"hp": 400, "lp": 6000, "highshelf": [3000, -6]}},
 "bonk":    {"file": "audio/assets/earshot/bonk.wav", "start": 0.0, "end": 0.49, "norm_peak_db": -8},
 "boing":   {"file": "audio/assets/earshot/boing.wav", "start": 0.0, "end": 0.71, "norm_peak_db": -10},
 "thud":    {"file": "audio/assets/earshot/thud.wav", "start": 0.0, "end": 0.47, "norm_peak_db": -6},
 "whoosh":  {"file": "audio/assets/earshot/whoosh.wav", "start": 0.0, "end": 0.22, "norm_peak_db": -10},
 "chirp":   {"file": "audio/assets/earshot/chirp.wav", "start": 0.0, "end": 1.79, "norm_peak_db": -12, "eq": {"hp": 1500}},
 "pop":     {"file": "audio/assets/earshot/pop.wav", "start": 0.0, "end": 0.27, "norm_peak_db": -10},
 "ding":    {"file": F("bell/fs-173932"), "start": 0.35, "end": 2.2, "norm_peak_db": -14, "fade_out": 0.6, "eq": {"hp": 300}},
}
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": round(t, 3), "gain_db": g, "pan": pan, "align": align})
a, b = shot("t1", 0); at("chirp", a + 0.3, -6, 0.3)
a, b = shot("t1", 1); d = b - a; at("squeak", a + 0.05, -14); at("pop", a + d * 0.45, -4); at("munch", a + d * 0.5, -4)
a, b = shot("t1", 3); at("crunch", a + 0.05, -4); at("whoosh", a + 0.45, -6)
a, b = shot("t2", 0); at("squeak", a + 0.05, -2); at("whoosh", b - 0.4, -8)
a, b = shot("t2", 2); at("thud", a + 0.35, -1)
a, b = shot("t3", 0); d = b - a; at("whoosh", a + d * 0.35, -2); at("pop", a + d * 0.8, -4)
a, b = shot("t3", 2); at("munch", a + 0.3, -4)
a, b = shot("t4", 0); at("ding", a + 0.2, -6)
a, b = shot("t4", 1); at("bonk", a + 0.55, 0); at("boing", a + 0.6, -6)
a, b = shot("t4", 3); d = b - a; at("whoosh", a + 0.25, -3); at("bonk", a + 0.25 + d * 0.5, -10); at("pop", a + 0.25 + d * 0.5, -4)
a, b = shot("t5", 0); at("chirp", a + 0.2, -6, -0.2)
a, b = shot("t5", 2); at("boing", a + 0.3, -4)
a, b = shot("t5", 3); P.append({"sample": "whir", "at": round(a + 0.05, 3), "gain_db": -2, "pan": 0, "align": "start"}); at("whoosh", a + 0.5, -6); at("whoosh", a + 1.1, -8)
a6, _ = shot("t6", 0)
for i in range(4): at("whoosh", a6 + 0.3 + i * 0.45, -10, [-0.3, 0.3][i % 2])
a, b = shot("t6", 2); at("lowbat", a + 0.05, -4); at("winddown", a + 0.1, -4)
a, b = shot("t6", 3); at("munch", a + 0.2, -4)
a, b = shot("t7", 0); at("wood", a + 0.3, -4, 0.3)
a, b = shot("t7", 3); d = b - a; at("whoosh", a + 0.35, -3); at("pop", a + 0.35 + d * 0.55, -4)
e = TURNS["end"]; cut = min(e["vo"] + 0.3, e["b"] - 2.2); at("chirp", e["a"] + 0.2, -4, 0.2); at("chirp", e["a"] + 1.3, -8, -0.2); at("munch", cut + 0.3, -4); at("pop", END - 1.7, -6)
# the whir has to stop when the battery dies (t6 shot 3): end the whir sample there
whir_len = shot("t6", 2)[0] + 0.15 - shot("t5", 3)[0]; samples["whir"]["end"] = round(samples["whir"]["start"] + whir_len, 3)
amb = [{"name": "am.garden", "file": F("ambience/fs-538598"), "src_start": 10, "src_end": 10 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.8, "gain_db": -2, "width": 0.9, "eq": {"hp": 80}},
       {"name": "am.birds", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": 24, "at": 0.0, "until": 24, "fade_in": 0.2, "fade_out": 1.0, "gain_db": -8, "width": 0.9, "eq": {"hp": 300}},
       {"name": "am.birds2", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": 24, "at": 23, "until": 47, "fade_in": 1.0, "fade_out": 1.0, "gain_db": -8, "width": 0.9, "eq": {"hp": 300}},
       {"name": "am.birds3", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": END - 46 + 0.5, "at": 46, "until": END, "fade_in": 1.0, "fade_out": 0.8, "gain_db": -8, "width": 0.9, "eq": {"hp": 300}}]
design = {"_doc": "The Backyard Bird Feeder Escalation: CC0 recordings + earshot accents placed on each shot (sound.py writes this file). Narration is mixed on top afterwards; music sits well under it.",
  "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": F("music/fs-666720"), "src_bpm": 120, "target_bpm": 120, "stretch": "none", "gain_db": -15, "eq": {"hp": 40},
            "segments": [{"label": "light bed, whole film", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.2, "fade_out": 0.05, "tail_fade": 1.6}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements,", len(amb), "beds")
