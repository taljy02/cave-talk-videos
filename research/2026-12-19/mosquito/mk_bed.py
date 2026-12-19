"""Sectioned music bed for the mosquito Short, one track per beat, from openly licensed Freesound tracks (downloaded for the squirrel Short):
sneaky pizzicato (bed, CO2) > spy suspense (fan, dead air) > full energy (lights, pillow) > groovy bass (pajamas, candle) > sneaky cello (surrender) > pizzicato sting.
CC0: Pizzicato Intrigue (younoise 569642), Spy-Game (InAvision 493909), Full of Energy (code_box 520192), Sneaky Cello Phrase (combustibleplatypus 609221), Short Pizzicato Song (DanJFilms 529008).
CC BY 4.0: Groovy Bass Action Theme Music (jjmarsan 476069) - credited in the description. Run: python3 -I mk_bed.py <music_dir>"""
import json, subprocess, sys, pathlib
HERE = pathlib.Path(__file__).parent; M = pathlib.Path(sys.argv[1]); T = json.loads((HERE / "timing.json").read_text()); E = T["end"]
S = {c: (a, b) for c, a, b, l in T["shots"]}
cuts = [0.0, S[6][0], S[9][0], S[12][0], S[18][0], E - 1.1, E + 0.3]
src = [("pizz_intrigue.mp3", 0.0), ("spygame.mp3", 3.0), ("fullenergy.mp3", 0.0), ("groovybass.mp3", 8.0), ("609221.mp3", 0.0), ("pizz.mp3", 48.3)]
X = 0.12; parts = []
for i, (f, s0) in enumerate(src):
    d = cuts[i + 1] - cuts[i] + X; out = f"/tmp/claude-0/s/637528003540/scratchpad/bed_{i}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(s0), "-t", f"{d:.3f}", "-i", str(M / f), "-af", f"loudnorm=I={-16 if i == 5 else -18}:TP=-2,afade=t=out:st={d - 0.25:.3f}:d=0.25", "-ar", "44100", "-ac", "2", out]); parts.append(out)
fc = "".join(f"[{i}]" for i in range(2)) + f"acrossfade=d={X}[a1];"
for i in range(2, len(parts)): fc += f"[a{i - 1}][{i}]acrossfade=d={X}[a{i}];"
fc = fc.rstrip(";"); args = sum([["-i", p] for p in parts], [])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args, "-filter_complex", fc, "-map", f"[a{len(parts) - 1}]", str(HERE / "audio/assets/music/bed-mosquito-sections.wav")])
print("bed", subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(HERE / "audio/assets/music/bed-mosquito-sections.wav")]).decode().strip(), "s; cuts", [round(c, 2) for c in cuts])
