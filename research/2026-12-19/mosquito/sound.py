"""Writes audio/sounddesign.json for the real-sound mixer: every effect sits on its shot (shots from timing.json), matching keyframes.md.
Effects are made with earshot (audio/assets/earshot); room tone is CC0 (Freesound 427851); music is the sectioned bed (mk_bed.py).
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root . --trace out/qa/trace.json"""
import json, pathlib, wave, contextlib
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]
SH = {c: (a, b) for c, a, b, l in T["shots"]}
def C(n, f=0.0): a, b = SH[n]; return round(a + f * (b - a), 3)
def length(f):
    with contextlib.closing(wave.open(str(HERE / f))) as w: return w.getnframes() / w.getframerate()
E = lambda n: f"audio/assets/earshot/{n}.wav"
def smp(n, peak=-10, end=None, **o): f = E(n); return {"file": f, "start": 0.0, "end": round(end or length(f), 3), "norm_peak_db": peak, **o}
samples = {n: smp(n) for n in ["click", "fwip", "ping", "clack", "whoosh", "snap", "slap", "whack", "cloth", "beep", "match", "tick", "zip", "swoosh", "ding", "clatter", "boing", "boom", "poof", "pop", "sting"]}
samples["gust"] = smp("gust", -10, 3.0, fade_in=0.08, fade_out=0.8)
samples["buzz"] = smp("buzz", -12, fade_in=0.05, fade_out=0.3, eq={"hp": 300})
samples["buzzshort"] = smp("buzz", -12, 1.4, fade_in=0.03, fade_out=0.3, eq={"hp": 300})
samples["fan"] = smp("fan", -10, fade_in=0.2, fade_out=0.5)
samples["creak"] = smp("creak", -10, 1.6, fade_out=0.3)
samples["thud"] = smp("thud", -8, eq={"hp": 80}); samples["clatter"] = smp("clatter", -10, 0.7, fade_out=0.2)
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": t, "gain_db": g, "pan": pan, "align": align})
at("click", C(1, 0.3), -2)                                                                       # 1 lamp click
at("buzz", C(2, 0.05), -2, -0.6, "start"); at("tick", C(2, 0.45), -10)                          # 2 bzzz-ZING past the ear, eye snap
at("fwip", C(3, 0.1), 0); at("cloth", C(3, 0.5), -8)                                            # 3 sheet yank and billow
at("ping", C(4, 0.2), -12); at("ping", C(4, 0.6), -14); at("buzzshort", C(4, 0.0), -14, 0.3, "start")  # 4 radar ping, distant hum
at("zip", C(5, 0.15), -6, 0.4); at("tick", C(5, 0.93), -4)                                      # 5 jet whine down the plume, tap on fabric
at("clack", C(6, 0.4), 0); at("clack", C(6, 0.45), -4); at("clack", C(6, 0.5), -6)              # 6 CLACK-CLACK-CLACK
P.append({"sample": "fan", "at": C(6, 0.42), "gain_db": -6, "pan": 0.2, "align": "start"}); P.append({"sample": "fan", "at": round(C(6, 0.42) + length(E("fan")) - 0.5, 3), "gain_db": -6, "pan": 0.2, "align": "start"})
P.append({"sample": "fan", "at": round(C(6, 0.42) + 2 * (length(E("fan")) - 0.5), 3), "gain_db": -6, "pan": 0.2, "align": "start"})
at("buzzshort", C(71, 0.05), -10, -0.4, "start"); at("gust", C(71, 0.2), -2, 0.3, "start"); at("boom", C(71, 0.225), -8); at("swoosh", C(71, 0.24), -2, -0.4); at("zip", C(71, 0.3), -8, -0.6)   # 7a: gust hit-stop, blasted off frame
at("swoosh", C(81, 0.0), -8)                                                                     # 8a dive
at("snap", C(9, 0.25), 0)                                                                        # 9 wall switch
at("whoosh", C(10, 0.28), -12); at("swoosh", C(10, 0.34), 0); at("pop", C(10, 0.42), -4, -0.3); at("poof", C(10, 0.44), -6); at("boing", C(10, 0.5), -12)   # 10 pull-back, swing, near-miss pop, feathers, spring settle
at("buzzshort", C(111, 0.0), -10, 0, "start")                                                     # 11a slow wings
at("whoosh", C(112, 0.02), -6); at("whack", C(112, 0.14), 0); at("boom", C(112, 0.14), -2); at("poof", C(112, 0.16), -4); at("clatter", C(112, 0.17), -6); at("swoosh", C(112, 0.16), -4, -0.5); at("zip", C(112, 0.2), -8, -0.7); at("boing", C(112, 0.22), -10)   # 11b slam: hit-stop boom, feathers, lamp, she is blasted away, spring recoil
at("cloth", C(12, 0.12), -2)                                                                     # 12 pajamas snap on
at("beep", C(13, 0.1), -10); at("beep", C(13, 0.6), -6); at("beep", C(13, 0.68), -6)            # 13 lock-on
at("whoosh", C(14, 0.3), -12); at("zip", C(14, 0.38), -10, 0.4); at("slap", C(14, 0.43), 0); at("boom", C(14, 0.43), -10)   # 14 pull back, she pops off, SLAP
at("match", C(15, 0.18), -2)                                                                     # 15 match strike
at("buzzshort", C(161, 0.0), -12, 0.3, "start"); at("tick", C(161, 0.36), 0); at("sting", C(161, 0.36), -6); at("boing", C(161, 0.4), -14)   # 16a jab: hit-stop sting, he jolts
at("buzzshort", C(162, 0.4), -14, -0.2, "start")                                                  # 16b happy zzz in the heat
at("ding", C(17, 0.1), -14)                                                                      # 17 bump ting
at("creak", C(18, 0.45), -6); at("thud", C(18, 0.58), -6); at("zip", C(18, 0.65), -10, -0.3)   # 18 window up, she zips out
for i, p in enumerate([-0.5, 0.0, 0.5]): at("buzz", round(C(19, 0.0) + i * 0.12, 3), -6 - i, p, "start")   # 19 three rising buzzes
at("ding", C(20, 0.2), -10)                                                                      # 20 phone notification
for i, p in enumerate([-0.3, 0.3, 0.0]): at("buzzshort", round(C(20, 0.3) + i * 0.15, 3), -12, p, "start")
amb = [{"name": "am.room", "file": "audio/assets/ambience/fs-427851_empty-room-tone-4-large-room-background-.mp3", "src_start": 5, "src_end": 5 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -6, "width": 0.8, "eq": {"hp": 60}},
       {"name": "am.fire", "file": E("crackle"), "src_start": 0, "src_end": 11.9, "at": C(15, 0.45), "until": SH[17][1], "fade_in": 0.3, "fade_out": 0.4, "gain_db": -6, "width": 0.4}]
design = {"_doc": "Why You Can't Out-Smart a Mosquito: earshot effects + CC0 room tone placed on each shot (sound.py writes this file). Narration is mixed on top in mux_final.py; music is the sectioned bed (mk_bed.py).",
  "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": "audio/assets/music/bed-mosquito-sections.wav", "src_bpm": 100, "target_bpm": 100, "stretch": "none", "gain_db": -13, "eq": {"hp": 40},
            "segments": [{"label": "Sectioned bed: sneaky pizzicato > spy suspense > full energy > groovy bass > sneaky cello > pizzicato sting", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.1, "fade_out": 0.05, "tail_fade": 0.8}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio").mkdir(exist_ok=True); (HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements,", len(amb), "beds")
