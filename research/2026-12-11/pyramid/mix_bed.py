"""Mixes hf/assets/audio/bed.wav: music drone, wind, scene ambiences and effects, timed from timing.json.
The narration stays as separate <audio> clips in the composition."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]
SC = {s["id"]: s for s in T["scenes"]}
O1 = "/tmp/claude-0/s/637528003540/scratchpad/ov"; O2 = "/tmp/claude-0/s/637528003540/scratchpad/ov2"
items = []  # file, start_in_file, length, at, gain_db, fade
items.append((f"{O2}/drone.mp3", 0, END, 0, -21, 2.0))
items.append((f"{O1}/wind.mp3", 0, 54, 0, -22, 1.5))
items.append((f"{O1}/wind.mp3", 0, SC["ramps"]["end"] - SC["sledge"]["start"], SC["sledge"]["start"], -24, 1.0))
items.append((f"{O1}/wind.mp3", 0, END - SC["inside"]["start"], SC["inside"]["start"], -22, 1.5))
q = SC["quarry"]; items.append((f"{O2}/hammer.mp3", 10, K["crack"] - q["start"], q["start"], -16, 0.6))
items.append((f"{O1}/rockhits.mp3", 0, 0.8, K["crack"], -4, 0))
items.append((f"{O1}/brick.mp3", 0.6, 1.2, K["crack"] + 0.15, -6, 0))
n = SC["nile"]; items.append((f"{O2}/river.mp3", 5, n["end"] - n["start"] + 0.5, n["start"], -17, 0.8))
items.append((f"{O1}/woodcreak.mp3", 1, 8, n["start"] + 2, -20, 0.5))
s = SC["sledge"]; items.append((f"{O2}/pour.mp3", 0, 6, K["pour"], -10, 0.3))
items.append((f"{O1}/slide.mp3", 2, s["end"] - K["tested"], K["tested"], -10, 0.5))
r = SC["ramps"]; items.append((f"{O1}/slide.mp3", 20, r["end"] - (K["hatnub"] - 3), K["hatnub"] - 3, -12, 0.5))
items.append((f"{O1}/woodcreak.mp3", 8, 4, K["hatnub"] - 2, -16, 0.4))
for sc in T["scenes"][1:]: items.append((f"{O1}/whooshdeep.wav" if False else f"{O1}/whoosh.wav", 0, None, sc["start"] - 0.25, -12, 0))
for k in ["blocks", "h146", "merer", "half", "beams", "standing"]: items.append((f"{O1}/clack.wav", 0, None, K[k], -12, 0))
args = ["ffmpeg", "-v", "error", "-y"]; fl = []
for i, (f, ss, ln, at, g, fd) in enumerate(items):
    args += ["-i", f]; c = f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo"
    if ss or ln: c += f",atrim=start={ss}" + (f":duration={ln}" if ln else "") + ",asetpts=PTS-STARTPTS"
    if fd: c += f",afade=t=in:d={fd}" + (f",afade=t=out:st={ln - fd}:d={fd}" if ln else "")
    c += f",volume={g}dB,adelay={int(at * 1000)}|{int(at * 1000)}[a{i}]"; fl.append(c)
fl.append("".join(f"[a{i}]" for i in range(len(items))) + f"amix=inputs={len(items)}:normalize=0,volume=2dB,alimiter=limit=0.7:level=false,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(items), "layers")
