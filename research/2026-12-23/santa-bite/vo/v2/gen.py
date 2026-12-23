"""v2 narration: the approved v1 synthetic voice as the anchor (its lines 3, 7 and 9), then every line cloned from that anchor with its own acting note, 2 seeds each."""
import json, subprocess, pathlib, sys
H = pathlib.Path(__file__).parent; L = json.loads((H.parent / "script_lines.json").read_text())
V = "Warm deep American male storyteller, energetic and animated, laughing smile in the voice, "
NOTE = {1: "setting up a fun secret with excitement", 2: "mischievous, playful suspense", 3: "quick and amused", 4: "teasing, amused, dragging out anyway",
        5: "slow comedic build, big stress on the word worst", 6: "astonished and excited, speeding up", 7: "sly and delighted, slowly relishing the words bigger dinner", 8: "triumphant, punchy, delighted",
        9: "holding back laughter, punchline delivery, big stress on out of a job", 10: "warm, hearty, happy chuckle"}
def post(out, **f):
    a = ["curl", "-s", "-o", str(out), "-w", "%{http_code}", "-X", "POST", "127.0.0.1:3900/generate"]
    for k, v in f.items(): a += ["-F", f"{k}=@{v}"] if k == "ref_audio" else ["--form-string", f"{k}={v}"]
    return subprocess.run(a, capture_output=True, text=True, timeout=900).stdout
for seed in map(int, sys.argv[1:]):
    for i, t in enumerate(L, 1): print(seed, i, post(H / f"s{i}_{seed}.wav", text=t, engine="voxcpm2", language="en", seed=seed, ref_audio=H / "anchor.wav", instruct=V + NOTE[i]), flush=True)
