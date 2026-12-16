"""raw.mp4 (picture + narration from the render) + out/audio/soundtrack.wav (real-sound) -> antikythera-story.mp4.
The soundtrack sits 9 LU under the voice and ducks a little under it (so the music, already 14 dB under the effects, lands about 25 LU under the voice);
then a two-pass loudnorm to -14 LUFS with a limiter."""
import json, re, subprocess, pathlib
HERE = pathlib.Path(__file__).parent; RAW, ST, OUT = HERE / "raw.mp4", HERE / "out/audio/soundtrack.wav", HERE / "antikythera-story.mp4"
def lufs(args):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
vo, st = lufs(["-i", str(RAW), "-map", "0:a"]), lufs(["-i", str(ST)]); g = (vo - 9) - st
mix = f"[1:a]volume={g:.2f}dB[s];[0:a]asplit[v][k];[s][k]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=350[d];[v][d]amix=inputs=2:normalize=0:duration=first[m]"
def run(af, extra):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", str(RAW), "-i", str(ST), "-filter_complex", mix + ";[m]" + af + "[a]", "-map", "0:v", "-map", "[a]", *extra], capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", run("loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", ["-f", "null", "-"])).group(0))
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.78,aresample=48000"
run(af, ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(OUT)])
print(f"voice {vo:.1f} LUFS, soundtrack {st:.1f} -> gain {g:+.1f} dB; final {lufs(['-i', str(OUT)]):.1f} LUFS ->", OUT.name)
