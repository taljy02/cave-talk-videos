"""raw.mp4 (picture + narration from the render) + out/audio/soundtrack.wav (real-sound) -> mosquito.mp4.
The soundtrack sits 9 LU under the voice and ducks a little under it (so the music, already 14 dB under the effects, lands about 25 LU under the voice);
then a two-pass loudnorm to -14 LUFS with a limiter."""
import json, re, subprocess, pathlib
HERE = pathlib.Path(__file__).parent; RAW, ST, OUT = HERE / "raw.mp4", HERE / "out/audio/soundtrack.wav", HERE / "mosquito.mp4"
import sys
if len(sys.argv) > 2: RAW, ST = HERE / sys.argv[1], HERE / sys.argv[2]  # e.g. raw_full.mkv out/audio/soundtrack_full.wav (karate opener joined)
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"; END = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(RAW)]))
af_end = f",afade=t=out:st={END - 0.35:.3f}:d=0.35"
def lufs(args):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
vo, st = lufs(["-i", str(RAW), "-map", "0:a", "-ss", "4.6"]) if len(sys.argv) > 2 else lufs(["-i", str(RAW), "-map", "0:a"]), lufs(["-i", str(ST)]); g = (vo - 9) - st
mix = f"[1:a]volume={g:.2f}dB[s];[0:a]asplit[v][k];[s][k]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=350[d];[v][d]amix=inputs=2:normalize=0:duration=first[m]"
def run(af, extra):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", str(RAW), "-i", str(ST), "-filter_complex", mix + ";[m]" + af + "[a]", "-map", "0:v", "-map", "[a]", *extra], capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", run("loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", ["-f", "null", "-"])).group(0))
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.78,aresample=48000" + af_end
# finishing pass on the picture: gentle contrast lift + vignette, and the hook title over the first 2.5 s (top band, inside the safe zone)
fade = "alpha='if(lt(t,2.2),min(1,t/0.15),max(0,1-(t-2.2)/0.35))'"
hook = lambda f, y, size, col: f"drawtext=fontfile={F}:textfile={HERE / f}:fontsize={size}:fontcolor={col}:borderw=10:bordercolor=0x14181f:x=(w-text_w)/2:y={y}:box=1:boxcolor=0xe0322f:boxborderw=22:{fade}"
VF = ",".join(["eq=contrast=1.05:saturation=1.06", "vignette=angle=PI/5:mode=forward", hook("hook1.txt", 300, 64, "white"), hook("hook2.txt", 400, 74, "0xffe14a")])
enc = ["-vf", VF, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(OUT)]
run(af, enc)
d = -14 - lufs(["-i", str(OUT)])  # loudnorm can fall back to dynamic mode and overshoot; trim the level once
if abs(d) > 0.3: run(af.replace(",alimiter", f",volume={d:.2f}dB,alimiter"), enc)  # trim before the limiter, so the peak stays capped
print(f"voice {vo:.1f} LUFS, soundtrack {st:.1f} -> gain {g:+.1f} dB; final {lufs(['-i', str(OUT)]):.1f} LUFS ->", OUT.name)
