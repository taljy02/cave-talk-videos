"""Soundtrack for the karate cold open (4.6 s): earshot effects on every hit (times from hf_open/assets/scenes.js cases 101-105)
over the CC0 "Full of Energy" (code_box, Freesound 520192) opening, mixed to -14 LUFS. Writes out/audio/opener.wav. Run: python3 -I opener_sound.py <music_dir>"""
import subprocess, sys, pathlib
HERE = pathlib.Path(__file__).parent; M = pathlib.Path(sys.argv[1]); E = lambda n: str(HERE / f"audio/assets/earshot/{n}.wav"); END = 4.6
CUES = [("buzz", 0.0, -16), ("whoosh", 0.25, -10), ("boing", 0.62, -12),                                    # 101 stance, guard snap
        ("whoosh", 1.02, -8), ("swoosh", 1.28, -2), ("pop", 1.34, -6), ("boom", 1.38, -2),                   # 102 wind-up, chop, she pops aside, hit-stop
        ("whoosh", 1.8, -6), ("pop", 1.89, -10), ("whoosh", 2.0, -6), ("pop", 2.09, -10), ("whoosh", 2.2, -6), ("pop", 2.29, -10), ("whoosh", 2.4, -6),   # 103 flurry
        ("swoosh", 2.88, 0), ("boom", 3.12, 0), ("whack", 3.12, -2), ("zip", 3.15, -4), ("swoosh", 3.16, -6),  # 104 spin, kick hit-stop, she is blasted away
        ("boing", 3.78, -8), ("thud", 4.15, -2), ("poof", 4.17, -4), ("buzzshort", 4.25, -14)]                # 105 wobble, flop onto the bed, she drifts back
inp, flt = ["-ss", "0", "-t", str(END + 0.2), "-i", str(M / "fullenergy.mp3")], ["[0]loudnorm=I=-22:TP=-3,afade=t=out:st=4.3:d=0.4,aformat=channel_layouts=stereo[m0]"]
for i, (n, t, g) in enumerate(CUES, 1):
    src = E("buzz") if n == "buzzshort" else E(n); inp += ["-i", src]; ms = int(t * 1000)
    flt.append(f"[{i}]atrim=0:{1.4 if n == 'buzzshort' else 6},volume={g}dB,aformat=channel_layouts=stereo,adelay={ms}|{ms}[s{i}]")
mix = "".join([f"[m0]"] + [f"[s{i}]" for i in range(1, len(CUES) + 1)]) + f"amix=inputs={len(CUES) + 1}:normalize=0,atrim=0:{END},loudnorm=I=-14:TP=-2[o]"
out = HERE / "out/audio/opener.wav"; out.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inp, "-filter_complex", ";".join(flt) + ";" + mix, "-map", "[o]", "-ar", "48000", str(out)], check=True); print("wrote", out)
