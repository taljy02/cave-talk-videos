"""Mixes hf/assets/audio/bed.wav for the obelisk Short (v2): action-drums music held steady under the narration, plus effects on the word anchors.
Music: "Fox Hunting (Action Drums)" by NightWolfCFM (freesound 439379, CC BY 4.0, credited in publish.md).
Effects: earshot (made locally, no licence needed) and CC0 Openverse files (hammer, rock hits, brick)."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]; SC = {s["id"]: s for s in T["scenes"]}
S = "/tmp/claude-0/s/637528003540/scratchpad"; G, O1, O2 = f"{S}/ga_snd", f"{S}/ov", f"{S}/ov2"
it = []  # (file, at, gain_db, extra filter)
add = lambda f, at, g, x="": it.append((f if "/" in f else f"{G}/{f}.wav", at, g, x))
# cuts: whip swoosh on the whip-pans (scenes.js SETCH), a light whoosh on the hard cuts
for c in ["never", "carve", "balls", "size", "leave", "ask"]: add("amb_fast_whip_swoosh", K[c] - 0.1, -6)
for c in ["carve.bedrock", "balls.dropped", "size.three", "today"]: add("whoosh", K[c] - 0.12, -14)
for c in ["hook.thousand", "never.never", "balls.dropped", "size.42", "crack.cracked", "today.still", "ask.yes"]: add("amb_soft_low_thump", K[c], -10)  # zoom punches
# desert air everywhere; the pounding crew while they work (hammer bed + a thud each time a ball lands in the close shots)
add("amb_gentle_wind_outdoors", 0, -12, f",aloop=loop=3:size=576000,atrim=duration={END},afade=t=in:d=0.1")
add(f"{O2}/hammer.mp3", 0, -15, f",atrim=start=10:duration={K['crack']},asetpts=PTS-STARTPTS,afade=t=in:d=0.1,afade=t=out:st={K['crack'] - 0.3}:d=0.3")
add(f"{O2}/hammer.mp3", K["ask"], -17, f",atrim=start=4:duration={END - K['ask']},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st={END - K['ask'] - 1}:d=1")
for ph in [0.111, 0.481, 0.851]:  # workers 3, 4, 5 (x 20-31, in the close shots): landing when (t*0.62+ph)%1 == 0.7
    n = 0
    while True:
        t = (n + 0.7 - ph) / 0.62; n += 1
        if t > K["size"]: break
        if t > K["balls"]: add(f"{O1}/rockhits.mp3", t, -9, ",atrim=duration=0.35,afade=t=out:st=0.25:d=0.1")
# cards: typewriter clack + ding
for c in ["hook.thousand", "carve", "size.42", "today.still"]:
    add("type", K[c] + (0.1 if c == "carve" else 0), -15, ",atrim=duration=0.3"); add("ding", K[c] + 0.35, -17, ",atrim=duration=0.8,afade=t=out:st=0.5:d=0.3")
# the crack: a deep rock split, falling grit, a gasp of silence in the hammers (they stop at the cut)
add(f"{O1}/rockhits.mp3", K["crack.cracked"], -2, ",atrim=duration=1.0")
add(f"{O1}/brick.mp3", K["crack.cracked"] + 0.1, -5, ",atrim=start=0.6:duration=1.4,asetpts=PTS-STARTPTS")
add("tank", K["crack.cracked"], -12, ",atrim=duration=1.2,lowpass=f=600,afade=t=out:st=0.7:d=0.5")
# sunset walk-off: evening crickets; the end: a pop on the comment card
add("crickets", K["leave"], -20, f",atrim=duration={K['today'] - K['leave']},afade=t=in:d=0.3,afade=t=out:st={K['today'] - K['leave'] - 0.3}:d=0.3")
add("pop", K["ask.yes"], -8)

args, fl = ["ffmpeg", "-v", "error", "-y"], []
for i, (f, at, g, x) in enumerate(it):
    args += ["-i", f]; d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{x},volume={g}dB,adelay={d}|{d}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(it))) + f"amix=inputs={len(it)}:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/ob_sfx.wav"], check=True)
vargs, vf = ["ffmpeg", "-v", "error", "-y"], []
for i, s in enumerate(T["scenes"]):
    vargs += ["-i", f"hf/assets/audio/{s['id']}_1.wav"]; d = int(s["start"] * 1000)
    vf.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]")
vf.append("".join(f"[v{i}]" for i in range(len(T["scenes"]))) + f"amix=inputs={len(T['scenes'])}:normalize=0,apad,atrim=duration={END}[vo]")
subprocess.run(vargs + ["-filter_complex", ";".join(vf), "-map", "[vo]", f"{S}/ob_vo.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{G}/foxhunt.mp3", "-i", f"{S}/ob_vo.wav", "-i", f"{S}/ob_sfx.wav", "-filter_complex",
  f"[0]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-27,afade=t=out:st={END - 1.8}:d=1.8[m];[m][1]sidechaincompress=threshold=0.05:ratio=2:attack=30:release=250:makeup=1[md];"
  f"[md][2]amix=inputs=2:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]", "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(it), "layers")
