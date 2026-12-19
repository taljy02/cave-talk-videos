"""Joins the karate cold open before the main cut: opener_raw.mp4 (picture, silent) + raw2.mp4 (picture + narration) -> raw_full.mp4,
and out/audio/opener.wav + out/audio/soundtrack.wav -> out/audio/soundtrack_full.wav. Then: python3 mux_final.py raw_full.mp4 out/audio/soundtrack_full.wav"""
import subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent; main = sys.argv[1] if len(sys.argv) > 1 else "raw2.mp4"
run = lambda *a: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)
run("-i", str(HERE / "opener_raw.mp4"), "-f", "lavfi", "-t", "4.6", "-i", "anullsrc=r=48000:cl=stereo", "-i", str(HERE / main),
    "-filter_complex", "[0:v]fps=30,format=yuv420p[v0];[2:v]fps=30,format=yuv420p[v1];[2:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][1:a][v1][a1]concat=n=2:v=1:a=1[v][a]",
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-c:a", "pcm_s16le", str(HERE / "raw_full.mkv"))
run("-i", str(HERE / "out/audio/opener.wav"), "-i", str(HERE / "out/audio/soundtrack.wav"), "-filter_complex", "[0]aresample=48000,aformat=channel_layouts=stereo[a];[1]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1[o]", "-map", "[o]", str(HERE / "out/audio/soundtrack_full.wav"))
print("joined -> raw_full.mkv, out/audio/soundtrack_full.wav")
