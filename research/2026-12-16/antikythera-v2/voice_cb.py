"""Generates hf/assets/audio/<scene>_<n>.wav with Chatterbox (Resemble AI, MIT licence, built-in voice) from script.json.
Chosen by the owner on 2026-12-15 over VoxCPM2 ("sounds like a robot"). Run with a Python that has chatterbox-tts installed:
  HF_HUB_DISABLE_XET=1 <venv>/bin/python -I voice_cb.py   (setuptools<81 is needed for its watermarker)."""
import json, pathlib, subprocess, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
HERE = pathlib.Path(__file__).parent; S = json.loads((HERE / "script.json").read_text()); V = S["voice"]
m = ChatterboxTTS.from_pretrained(device="cpu")
for sc in S["scenes"]:
    for i, text in enumerate(sc["lines"]):
        torch.manual_seed(V.get("seed", 7) + i)
        w = m.generate(text, exaggeration=V.get("exaggeration", 0.5), cfg_weight=V.get("cfg_weight", 0.5))
        raw = HERE / f"hf/assets/audio/{sc['id']}_{i + 1}.raw.wav"; out = raw.with_name(f"{sc['id']}_{i + 1}.wav"); ta.save(str(raw), w, m.sr)
        # trim only the silence at the start and end; the model's own pauses and pace stay untouched
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", "48000", str(out)], check=True); raw.unlink()
        print(sc["id"], i + 1, round(w.shape[-1] / m.sr, 2), flush=True)
