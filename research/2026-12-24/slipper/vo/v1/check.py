"""Per take: transcript match, length, pitch median and spread (semitones), loudness. Old v1 lines as the baseline."""
import json, sys, subprocess, re, difflib, pathlib, numpy as np, librosa
from faster_whisper import WhisperModel
H = pathlib.Path(__file__).parent; L = json.loads((H.parent / "script_lines.json").read_text()); m = WhisperModel("small.en", device="cpu", compute_type="int8")
n = lambda s: re.sub(r"[^a-z ]", "", s.lower().replace("'", "")).split()
for f in sys.argv[1:]:
    p = pathlib.Path(f); i = int(re.match(r"s(\d+)", p.name)[1])
    y = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout, np.float32)
    t = " ".join(s.text for s in m.transcribe(y)[0]).strip(); f0, v, _ = librosa.pyin(y, fmin=65, fmax=500, sr=16000, frame_length=1024, hop_length=320); f0 = f0[~np.isnan(f0)]; f0 = f0 if len(f0) else np.array([1.0])
    st = 12 * np.log2(f0 / np.median(f0)); print(f"{p.parent.name}/{p.name:12} {len(y)/16000:4.2f}s match {difflib.SequenceMatcher(None, n(L[i-1]), n(t)).ratio():.2f} f0 {np.median(f0):4.0f} spread {np.percentile(st,95)-np.percentile(st,5):4.1f}st | {t}")
