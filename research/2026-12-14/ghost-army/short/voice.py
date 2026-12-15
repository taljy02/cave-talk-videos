"""Generates hf/assets/audio/<scene>_<n>.wav with VoiceStudio (VoxCPM2, Apache-2.0) from script.json."""
import json, subprocess, pathlib, sys
HERE = pathlib.Path(__file__).parent; S = json.loads((HERE / "script.json").read_text()); V = S["voice"]
only = set(sys.argv[1:])
for sc in S["scenes"]:
    for i, text in enumerate(sc["lines"]):
        out = HERE / f"hf/assets/audio/{sc['id']}_{i + 1}.wav"
        if only and sc["id"] not in only: continue
        r = subprocess.run(["curl", "-s", "-X", "POST", "http://127.0.0.1:3900/generate", "-F", f"text={text}", "-F", "language=en", "-F", f"instruct={V['instruct']}",
                            "-F", f"engine={V['engine']}", "-F", f"seed={sc.get('seed', V['seed'])}", "-o", str(out), "-w", "%{http_code}"], capture_output=True, text=True)
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout.strip()
        if V.get("post"):  # tighten pauses and pace to the reference reels (~4 words/s)
            tmp = out.with_suffix(".tmp.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out), "-af", V["post"], str(tmp)], check=True); tmp.replace(out)
            d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout.strip()
        print(sc["id"], i + 1, r.stdout, d, flush=True)
