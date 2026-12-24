"""Narration: the approved v1 synthetic voice as the anchor (its lines 3, 7 and 9), then every line cloned from that anchor with its own acting note, 2 seeds each."""
import json, subprocess, pathlib, sys, time
H = pathlib.Path(__file__).parent; L = json.loads((H.parent / "script_lines.json").read_text())
V = "Warm deep American male storyteller, energetic and animated, laughing smile in the voice, "
NOTE = {1: "amused and quick, then a dry knowing beat on again", 2: "suspenseful build, then baffled", 3: "fast, increasingly frantic list", 4: "sly, leaning in with a secret",
        5: "bursting with delight, big stress on slipper", 6: "rising comic dread, slow on the word nose", 7: "tense and confident", 8: "deadpan, then a gleeful punchline on she didn't",
        9: "warm, sarcastic, cheerful"}
def post(out, **f):
    a = ["curl", "-s", "-o", str(out), "-w", "%{http_code}", "-X", "POST", "127.0.0.1:3900/generate"]
    for k, v in f.items(): a += ["-F", f"{k}=@{v}"] if k == "ref_audio" else ["--form-string", f"{k}={v}"]
    for _ in range(90):  # 503 or 000 = the server is still loading
        c = subprocess.run(a, capture_output=True, text=True, timeout=900).stdout
        if c not in ("503", "000"): return c
        time.sleep(5)
    sys.exit("voice server never became ready")
for seed in map(int, sys.argv[1:]):
    for i, t in enumerate(L, 1): print(seed, i, post(H / f"s{i}_{seed}.wav", text=t, engine="voxcpm2", language="en", seed=seed, ref_audio=H / "anchor.wav", instruct=V + NOTE[i]), flush=True)
