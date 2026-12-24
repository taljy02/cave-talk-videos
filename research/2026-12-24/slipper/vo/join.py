import json, subprocess, re, difflib, sys
import numpy as np
def pcm(f):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32)
from faster_whisper import WhisperModel
lines = json.load(open("script_lines.json"))
m = WhisperModel("small.en", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("-", " ")).split()
words_all, t0, parts = [], 0.0, []
TGT = [2.6] * 10  # spacing here is only for review; place_vo.py sets the real starts
for i, t in enumerate(lines, 1):
    src = sys.argv[i] if len(sys.argv) > i and sys.argv[i] != "-" else f"s{i}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",src,"-af",
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
        "-ar","44100","-ac","1",f"t{i}.wav"])
    segs, _ = m.transcribe(pcm(f"t{i}.wav"), word_timestamps=True, beam_size=5)
    ws = [w for s in segs for w in s.words]
    heard = " ".join(w.word for w in ws)
    ratio = difflib.SequenceMatcher(None, norm(t), norm(heard)).ratio()
    dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"t{i}.wav"],capture_output=True,text=True).stdout)
    gaps = [round(b.start-a.end,2) for a,b in zip(ws,ws[1:]) if b.start-a.end > 0.35]
    print(i, src, f"{dur:.2f}s", f"match {ratio:.2f}", "pauses>0.35:", gaps, "|", heard.strip())
    for w in ws: words_all.append({"w": w.word.strip(), "s": round(t0+w.start,3), "e": round(t0+w.end,3), "line": i})
    parts.append((f"t{i}.wav", t0, dur)); t0 += max(dur + 0.15, TGT[i-1])
json.dump(words_all, open("words.json","w"), indent=0)
json.dump([{"line":i+1,"a":round(a,3),"b":round(a+d,3)} for i,(f,a,d) in enumerate(parts)], open("timing.json","w"), indent=1)
inp = []; flt = []
for k,(f,a,d) in enumerate(parts):
    inp += ["-i", f]; flt.append(f"[{k}]adelay={int(a*1000)}|{int(a*1000)}[d{k}]")
mix = ";".join(flt) + ";" + "".join(f"[d{k}]" for k in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0[o]"
subprocess.run(["ffmpeg","-y","-loglevel","error",*inp,"-filter_complex",mix,"-map","[o]","narration.wav"])
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","narration.wav","-af","loudnorm=I=-16:TP=-1.5","-b:a","192k","narration.mp3"])
print("total", round(t0,2))
