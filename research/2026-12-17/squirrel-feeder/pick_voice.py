"""Picks one take per line from takes/ (voice_turbo.py): whisper (small.en, no prompt) must hear every script word, then the pace closest to
4.0 words/s wins (v4). Copies the pick to hf/assets/audio/<id>.wav (silence trimmed, 48 kHz) and writes words.json + voice_pick.json.
Run with VoiceStudio's venv python: HF_HUB_DISABLE_XET=1 .../voicestudio/.venv/bin/python -I pick_voice.py"""
import json, pathlib, re, subprocess, difflib
from faster_whisper import WhisperModel
HERE = pathlib.Path(__file__).parent; S = json.loads((HERE / "script.json").read_text())
NUM = {"10": "ten", "10x": "ten"}
norm = lambda t: [NUM.get(w, w) for w in re.sub(r"[^a-z0-9' ]", " ", t.lower().replace("-", " ")).split()]
PAUSE = 0.1
m = WhisperModel("small.en", device="cpu", compute_type="int8"); words, pick = {}, {}
for tr in S["turns"]:
    want = norm(tr["line"]); best = None
    for f in sorted((HERE / "takes").glob(f"{tr['id']}_s*.wav")):
        segs, _ = m.transcribe(str(f), word_timestamps=True); ws = [w for s in segs for w in s.words]
        got = norm(" ".join(w.word for w in ws)); ratio = difflib.SequenceMatcher(None, want, got).ratio()
        span = ws[-1].end - ws[0].start if ws else 99; wps = len(want) / span
        score = (ratio >= 0.999, -abs(wps - 4.0)) if ratio >= 0.999 else (False, ratio - 9)
        print(tr["id"], f.name, f"match {ratio:.3f}", f"{wps:.2f} w/s", "|", " ".join(got), flush=True)
        if best is None or score > best[0]: best = (score, f, ratio, wps)
    _, f, ratio, wps = best; out = HERE / f"hf/assets/audio/{tr['id']}.wav"
    # human pacing: a short breath at every comma, then slow the line toward 3.5 words/s (never more than 15 %, pitch kept)
    segs, _ = m.transcribe(str(f), word_timestamps=True); ws = [w for s in segs for w in s.words]; toks = tr["line"].split(); cuts = []
    if len(ws) == len(toks): cuts = [round((ws[i].end + ws[i + 1].start) / 2, 3) for i, tk in enumerate(toks[:-1]) if tk.endswith(",")]
    edges = [0] + cuts + [None]; parts = []
    for i in range(len(edges) - 1):
        parts.append(f"[0]atrim=start={edges[i]}" + (f":end={edges[i + 1]}" if edges[i + 1] else "") + f",asetpts=PTS-STARTPTS[p{i}]")
    n = len(edges) - 1; chain = "".join(f"[p{i}]" + (f"[g{i}]" if i < n - 1 else "") for i in range(n))
    gaps = "".join(f";anullsrc=r=24000:cl=mono,atrim=0:{PAUSE}[g{i}]" for i in range(n - 1))
    span = ws[-1].end - ws[0].start + PAUSE * len(cuts); tempo = max(1.0, min(1.12, 4.0 * span / len(toks)))  # ElevenLabs Will at speed 1.15: keep its own pace, never slow it
    fc = ";".join(parts) + gaps + f";{chain}concat=n={2 * n - 1}:v=0:a=1,aresample=24000,rubberband=tempo={tempo:.3f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-filter_complex", fc, "-map", "[o]", "-ar", "48000", str(out)], check=True)
    segs, _ = m.transcribe(str(out), word_timestamps=True)
    words[tr["id"]] = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
    pick[tr["id"]] = {"take": f.name, "match": round(ratio, 3), "raw_wps": round(wps, 2), "comma_pauses": len(cuts), "tempo": round(tempo, 3), "final_wps": round(len(toks) / (words_last := ws2[-1][1] - ws2[0][0]), 2) if (ws2 := [[w.start, w.end] for s in m.transcribe(str(out), word_timestamps=True)[0] for w in s.words]) else 0}; print("PICK", tr["id"], pick[tr["id"]], flush=True)
(HERE / "words.json").write_text(json.dumps(words, indent=1)); (HERE / "voice_pick.json").write_text(json.dumps(pick, indent=1))
