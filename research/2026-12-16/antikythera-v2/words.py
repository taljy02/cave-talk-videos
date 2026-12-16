"""Word timestamps for every narration line (faster-whisper small.en, MIT) -> words.json. Run with VoiceStudio's venv python."""
import json, pathlib
from faster_whisper import WhisperModel
HERE = pathlib.Path(__file__).parent; S = json.loads((HERE / "script.json").read_text())
m = WhisperModel("small.en", device="cpu", compute_type="int8"); out = {}
for sc in S["scenes"]:
    for i, text in enumerate(sc["lines"]):
        f = HERE / f"hf/assets/audio/{sc['id']}_{i + 1}.wav"
        segs, _ = m.transcribe(str(f), word_timestamps=True, initial_prompt=text)
        ws = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
        out[f"{sc['id']}_{i + 1}"] = ws; print(sc["id"], " ".join(w[2] for w in ws), flush=True)
(HERE / "words.json").write_text(json.dumps(out, indent=1))
