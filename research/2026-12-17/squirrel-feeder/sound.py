"""Writes audio/sounddesign.json for the real-sound mixer (v3: 30 cuts of 2 s, owner's blueprint): every sound sits on its cut.
Recordings are CC0 (Freesound; manifests in audio/assets/manifests); five cartoon accents are made with earshot (audio/assets/earshot).
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root ."""
import json, pathlib, glob
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]; TURNS = {t["id"]: t for t in T["turns"]}
F = lambda pre: glob.glob(str(HERE / f"audio/assets/{pre}*"))[0].split(str(HERE) + "/")[1]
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
 "ratchet": {"file": "audio/assets/earshot/ratchet.wav", "start": 0.6, "end": 2.2, "norm_peak_db": -10, "fade_out": 0.2},
 "hammer":  {"file": "audio/assets/earshot/hammer.wav", "start": 1.0, "end": 1.6, "norm_peak_db": -6, "fade_out": 0.2},
 "beep":    {"file": "audio/assets/earshot/beep.wav", "start": 0.0, "end": 0.16, "norm_peak_db": -12},
 "ding":    {"file": F("bell/fs-173932"), "start": 0.35, "end": 2.2, "norm_peak_db": -14, "fade_out": 0.6, "eq": {"hp": 300}},
}
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": round(t, 3), "gain_db": g, "pan": pan, "align": align})
C = lambda n: 2.0 * (n - 1)  # v3 (owner's blueprint): cut n starts at 2(n-1) s
at("chirp", C(1) + 0.3, -6, 0.3); at("ding", C(1) + 0.85, -10)                       # 1 feeder clinks onto the hook
at("squeak", C(2) + 0.05, -8); at("munch", C(2) + 1.0, -4)                             # 2 claws on the pole, then eating
at("thud", C(3) + 0.1, -14)                                                             # 3 palms on the glass
at("crunch", C(4) + 0.1, -6); at("chirp", C(4) + 1.2, -12, -0.3)                       # 4 last seed, a bird far off
for i in range(3): at("squeak", C(5) + 0.2 + i * 0.6, -16, 0.1)                         # 5 rag squeaking on the pole
at("squeak", C(6) + 0.05, -6); at("whoosh", C(6) + 0.6, -8); at("thud", C(6) + 1.75, -2); at("pop", C(6) + 1.78, -8)  # 6 slide and land
at("chirp", C(7) + 0.5, -12, 0.3)                                                       # 7 patio
at("squeak", C(9) + 0.2, -16)                                                           # 9 coiling
at("boing", C(10) + 0.12, -8); at("whoosh", C(10) + 0.3, -2)                             # 10 the leap
at("wood", C(11) + 0.02, -4); at("pop", C(11) + 0.05, -8); at("munch", C(11) + 0.8, -4) # 11 lands on the roof, grabs seeds
at("ding", C(13) + 0.1, -12); at("ratchet", C(13) + 0.25, -4)                           # 13 the wrench
at("bonk", C(14) + 0.6, 0); at("boing", C(14) + 0.65, -6)                               # 14 nose into the dome
at("chirp", C(15) + 0.4, -10, -0.3)                                                     # 15 smug nod
at("bonk", C(16) + 0.55, -8); at("munch", C(16) + 0.9, -4)                             # 16 drops onto the dome
at("chirp", C(17) + 0.15, -6, 0.2); at("chirp", C(17) + 1.0, -8, -0.2)                  # 17 sparrows on the ring
at("ding", C(18) + 0.2, -12); at("ding", C(18) + 0.95, -14)                             # 18 taps the ring
at("squeak", C(19) + 0.1, -12); at("beep", C(19) + 0.9, -8)                              # 19 steps on, LED blinks on
at("whoosh", C(20) + 0.2, -6); at("whoosh", C(20) + 0.75, -8, 0.3); at("whoosh", C(20) + 1.3, -8, -0.3)  # 20 spin
for i in range(3): at("whoosh", C(22) + 0.2 + i * 0.6, -14, [-0.3, 0.3, 0][i])          # 22 still spinning
at("lowbat", C(23) + 0.05, -4); at("winddown", C(23) + 0.1, -4)                          # 23 the battery dies
at("munch", C(24) + 0.6, -4)                                                            # 24 munching
at("chirp", C(25) + 0.3, -14, 0.3)                                                      # 25 evening
at("hammer", C(26) + 0.17, -2); at("hammer", C(26) + 0.87, -2)                           # 26 two hits on the post
at("chirp", C(27) + 0.5, -14, -0.3)                                                     # 27 porch
at("whoosh", C(28) + 0.1, -10); at("boing", C(28) + 1.2, -8); at("wood", C(28) + 1.75, -6)  # 28 sprint, leap, land
at("chirp", C(29) + 0.1, -4, 0.2); at("chirp", C(29) + 0.7, -6, -0.2); at("chirp", C(29) + 1.4, -8, 0.1)  # 29 birds on his tray
at("munch", C(30) + 0.0, -6); at("pop", C(30) + 0.62, -10)                              # 30 stops chewing: the glare
P.append({"sample": "whir", "at": round(C(20) + 0.02, 3), "gain_db": -4, "pan": 0, "align": "start"})  # the motor runs until the battery dies (cut 23)
samples["whir"]["end"] = round(samples["whir"]["start"] + (C(23) + 1.6 - C(20)), 3)
amb = [{"name": "am.garden", "file": F("ambience/fs-538598"), "src_start": 10, "src_end": 10 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.8, "gain_db": -2, "width": 0.9, "eq": {"hp": 80}},
       {"name": "am.birds", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": 24, "at": 0.0, "until": 24, "fade_in": 0.2, "fade_out": 1.0, "gain_db": -8, "width": 0.9, "eq": {"hp": 300}},
       {"name": "am.birds2", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": 24, "at": 23, "until": 47, "fade_in": 1.0, "fade_out": 1.0, "gain_db": -8, "width": 0.9, "eq": {"hp": 300}},
       {"name": "am.birds3", "file": F("ambience/fs-189470"), "src_start": 0, "src_end": END - 46 + 0.5, "at": 46, "until": END, "fade_in": 1.0, "fade_out": 0.8, "gain_db": -10, "width": 0.9, "eq": {"hp": 300}}]
design = {"_doc": "The Backyard Bird Feeder Escalation: CC0 recordings + earshot accents placed on each shot (sound.py writes this file). Narration is mixed on top afterwards; music (Numskull, quirky funk) is the bed.",
  "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": F("music/fs-650939"), "src_bpm": 76, "target_bpm": 76, "stretch": "none", "gain_db": -13, "eq": {"hp": 40},
            "segments": [{"label": "Numskull (CC0): playful quirky bed (owner 2026-12-17: old track did not match)", "src_from": 0.0, "src_to": 50.6, "at": 0.0, "fade_in": 0.2, "fade_out": 0.3},
                           {"label": "Numskull, 12 bars back, to fill 60 s", "src_from": 12.7, "src_to": 12.7 + END - 50.3 + 0.05, "at": 50.3, "fade_in": 0.3, "fade_out": 0.05, "tail_fade": 1.6}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements,", len(amb), "beds")
