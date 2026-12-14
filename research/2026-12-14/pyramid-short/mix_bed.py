"""Mixes hf/assets/audio/bed.wav for the white-pyramid Short: CC0 music ducked under the narration, wind, pounding, the crack, whooshes on cuts.
Sources: music szegvari (CC0); wind klankbeeld (CC BY 4.0, credit in publish.md); other effects CC0 (Openverse), same files as the pyramid video."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]
SC = {s["id"]: s for s in T["scenes"]}
S = "/tmp/claude-0/s/637528003540/scratchpad"; O1, O2 = f"{S}/ov", f"{S}/ov2"
items = [(f"{O1}/wind.mp3", 0, END, 0, -21, 1.0)]  # file, start_in_file, length, at, gain_db, fade
t = SC["tura"]; items.append((f"{O2}/river.mp3", 5, t["end"] - t["start"] + 0.3, t["start"], -15, 0.3))
q = SC["quake"]; items.append((f"{O2}/drone.mp3", 0, q["end"] - K["quake"] + 0.4, K["quake"] - 0.3, -8, 0.3))
for i, dt in enumerate([0, 0.5, 1.1, 1.7, 2.4]): items.append((f"{O1}/rockhits.mp3", 0, 1.0, K["quake"] - 0.2 + dt, -4 - i, 0))
items.append((f"{O1}/brick.mp3", 0.6, 1.4, K["stripped"], -6, 0))
c = SC["cairo"]; items.append((f"{O1}/slide.mp3", 2, c["end"] - c["start"], c["start"], -10, 0.4))
items.append((f"{O1}/woodcreak.mp3", 1, c["end"] - c["start"], c["start"], -16, 0.4))
for sc in T["scenes"][1:]: items.append((f"{O1}/whoosh.wav", 0, None, sc["start"] - 0.2, -10, 0))
items.append((f"{O1}/whoosh.wav", 0, None, K["where"] - 0.35, -12, 0))
for k in ["today", "sultan", "short", "ask"]: items.append((f"{O1}/clack.wav", 0, None, K[k], -11, 0))
args = ["ffmpeg", "-v", "error", "-y"]; fl = []
for i, (f, ss, ln, at, g, fd) in enumerate(items):
    args += ["-i", f]; c = f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo"
    if ss or ln: c += f",atrim=start={ss}" + (f":duration={ln}" if ln else "") + ",asetpts=PTS-STARTPTS"
    if fd: c += f",afade=t=in:d={fd}" + (f",afade=t=out:st={ln - fd}:d={fd}" if ln else "")
    c += f",volume={g}dB,adelay={int(at * 1000)}|{int(at * 1000)}[a{i}]"; fl.append(c)
fl.append("".join(f"[a{i}]" for i in range(len(items))) + f"amix=inputs={len(items)}:normalize=0,volume=2dB,alimiter=limit=0.7:level=false,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/pw_sfx.wav"], check=True)
vargs = ["ffmpeg", "-v", "error", "-y"]; vf = []
for i, l in enumerate(T["lines"]):
    vargs += ["-i", f"hf/assets/audio/{l['file']}"]; d = int(l["start"] * 1000); vf.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]")
vf.append("".join(f"[v{i}]" for i in range(len(T["lines"]))) + f"amix=inputs={len(T['lines'])}:normalize=0,apad=whole_dur={END}[vo]")
subprocess.run(vargs + ["-filter_complex", ";".join(vf), "-map", "[vo]", "-t", str(END), f"{S}/pw_vo.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/mus/music.wav", "-i", f"{S}/pw_vo.wav", "-i", f"{S}/pw_sfx.wav",
  "-filter_complex", f"[0]volume=-5dB,afade=t=out:st={END - 1.5}:d=1.5[m];[m][1]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=400:makeup=1[md];[md][2]amix=inputs=2:normalize=0,alimiter=limit=0.7:level=false[out]",
  "-map", "[out]", "-t", str(END), "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(items), "layers")
