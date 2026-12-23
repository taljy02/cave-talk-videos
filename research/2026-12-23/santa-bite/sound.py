"""Writes audio/sounddesign.json for the real-sound mixer: earshot effects on each shot (timing.json), CC0 room tone, two earshot music beds.
Run: python3 sound.py && python3 -I <real-sound>/scripts/mix.py --root . --trace out/qa/trace.json"""
import json, pathlib, wave, contextlib
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); END = T["end"]
SH = {c: (a, b) for c, a, b, l in T["shots"]}
def C(n, f=0.0): a, b = SH[n]; return round(a + f * (b - a), 3)
def length(f):
    with contextlib.closing(wave.open(str(HERE / f))) as w: return w.getnframes() / w.getframerate()
E = lambda n: f"audio/assets/earshot/{n}.wav"
def smp(n, peak=-10, end=None, **o): f = E(n); return {"file": f, "start": 0.0, "end": round(end or length(f), 3), "norm_peak_db": peak, **o}
samples = {n: smp(n) for n in ["click", "fwip", "ping", "whoosh", "slap", "cloth", "beep", "tick", "zip", "swoosh", "ding", "boing", "boom", "poof", "pop", "sting", "creak", "thud"]}
samples["buzz"] = smp("buzz", -12, fade_in=0.05, fade_out=0.3, eq={"hp": 300})
samples["buzzshort"] = smp("buzz", -12, 1.4, fade_in=0.03, fade_out=0.3, eq={"hp": 300})
samples["sparkle"] = smp("magic_sparkle_chime", -10, 2.5, fade_out=0.8)
P = []
def at(s, t, g=0, pan=0, align="attack"): P.append({"sample": s, "at": t, "gain_db": g, "pan": pan, "align": align})
at("buzzshort", C(1, 0.0), -14, 0.3, "start")                                                    # 1 hook: a thin buzz by his ear
at("buzz", C(2, 0.05), -2, -0.6, "start"); at("tick", C(2, 0.35), -8)                            # 2 bzzz-ZING past the ear, eyes snap open
at("fwip", C(3, 0.1), 0); at("cloth", C(3, 0.5), -8)                                             # 3 duvet yank
at("ping", C(4, 0.2), -12); at("ping", C(4, 0.6), -14); at("buzzshort", C(4, 0.0), -14, 0.3, "start")   # 4 radar ping on his breath
at("tick", C(5, 0.25), -6); at("creak", C(5, 0.45), -6); at("thud", C(5, 0.75), -8)             # 5 she lands on his nose; the window creaks open; boots land
at("boing", C(6, 0.1), -12); at("pop", C(6, 0.52), -6)                                           # 6 Santa's here; eyes slam shut
at("beep", C(7, 0.15), -10); at("beep", C(7, 0.45), -6); at("beep", C(7, 0.5), -6)               # 7 lock-on
at("buzzshort", C(8, 0.0), -10, 0.2, "start"); at("whoosh", C(8, 0.34), -10); at("sting", C(8, 0.4), -4); at("boom", C(8, 0.4), -10); at("boing", C(8, 0.45), -12)   # 8 jab: hit-stop sting
at("sparkle", C(8, 0.45), -6, 0, "start")                                                         # 8 nose lights up
at("ding", C(9, 0.05), -8); at("swoosh", C(9, 0.8), -10)                                         # 9 RUDOLPH: FIRED badge, exit
at("ding", C(10, 0.1), -12)                                                                       # 10 the present
amb = [{"name": "am.room", "file": "audio/assets/ambience/fs-427851_empty-room-tone-4-large-room-background-.mp3", "src_start": 5, "src_end": 5 + END + 1, "at": 0.0, "until": END, "fade_in": 0.2, "fade_out": 0.5, "gain_db": -8, "width": 0.8, "eq": {"hp": 60}}]
design = {"_doc": "The Mosquito That Fired Rudolph: earshot effects + CC0 room tone on each shot (sound.py writes this file). Narration is mixed in mux.", "duration": END, "samples": samples, "place": P, "ambience": amb,
  "music": {"file": "audio/assets/music/bed.wav", "src_bpm": 100, "target_bpm": 100, "stretch": "none", "gain_db": -13, "eq": {"hp": 40}, "segments": [{"label": "earshot pizzicato bed, then the warm jingle bed from the bite (pre-joined in bed.wav)", "src_from": 0.0, "src_to": END + 0.05, "at": 0.0, "fade_in": 0.1, "fade_out": 0.05, "tail_fade": 0.8}]},
  "buses": {"music": {"gain_db": 0.0}, "amb": {"gain_db": -6.0}, "sfx": {"gain_db": 0.0}}, "master": {"lufs": -14, "ceiling": 0.77, "no_glue": True}}
(HERE / "audio").mkdir(exist_ok=True); (HERE / "audio/sounddesign.json").write_text(json.dumps(design, indent=1)); print(len(P), "placements")
