"""Puts each trimmed line (vo/t1..t10.wav, from vo/join.py) at its start inside its shot (script.json "cut") -> hf/assets/audio/vo.wav.
Lines are levelled to each other first, so the shouted ones don't jump out."""
import json, pathlib, subprocess, re
H = pathlib.Path(__file__).parent; S = json.loads((H / "script.json").read_text()); t0, inp, flt = 0.0, [], []
for k, (c, dur, vo) in enumerate(S["cut"]):
    f = H / f"vo/t{c}.wav"; rms = float(re.findall(r"mean_volume: (-?[\d.]+)", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr)[0])
    L = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])); print(c, f"{t0 + vo:.2f}s +{L:.2f}s in a {dur}s shot", "" if vo + L <= dur + 0.15 else "<-- RUNS OVER THE CUT")
    ms = round((t0 + vo) * 1000); inp += ["-i", str(f)]; flt.append(f"[{k}]volume={-20 - rms:.2f}dB,adelay={ms}[d{k}]"); t0 += dur
n = len(inp) // 2
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(flt) + ";" + "".join(f"[d{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120:makeup=1.5,alimiter=limit=0.8,apad=whole_dur={t0}[o]", "-map", "[o]", "-ar", "44100", "-t", str(t0), str(H / "hf/assets/audio/vo.wav")], check=True)
