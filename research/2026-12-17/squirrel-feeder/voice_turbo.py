"""Narration for the squirrel Short with Chatterbox Turbo (Resemble AI, MIT licence), speaking in our own narrator's voice
(audio/narrator_prompt.wav: two takes of the earlier Chatterbox built-in voice). Owner's voice brief (2026-12-17): calm, deep, deadpan,
about 3.5 words a second, like a person talking, not reading. Writes takes/<id>_s<seed>.wav for every seed; pick_voice.py picks one per line.
  HF_HUB_DISABLE_XET=1 <chatterbox venv>/bin/python -I voice_turbo.py"""
import json, pathlib, torch, torchaudio as ta
from chatterbox.tts_turbo import ChatterboxTurboTTS
HERE = pathlib.Path(__file__).parent; S = json.loads((HERE / "script.json").read_text()); V = S["voice"]
out = HERE / "takes"; out.mkdir(exist_ok=True)
m = ChatterboxTurboTTS.from_pretrained(device="cpu"); m.prepare_conditionals(str(HERE / "audio/narrator_prompt.wav"))
for tr in S["turns"]:
    for seed in V["seeds"]:
        f = out / f"{tr['id']}_s{seed}.wav"
        if f.exists(): continue
        torch.manual_seed(seed); w = m.generate(tr["line"], temperature=V["temperature"]); ta.save(str(f), w, m.sr)
        print(tr["id"], seed, round(w.shape[-1] / m.sr, 2), flush=True)
