"""Mixes hf/assets/audio/bed.wav for "My Bed on Monday Morning": a light happy music bed plus comic effects on the beats.
Music: "Cute Happy Background Music" by Seth_Makes_Sounds (freesound 666720, CC0). Effects: earshot (made locally)."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]
S = "/tmp/claude-0/s/637528003540/scratchpad"; G, M = f"{S}/mbsnd", f"{S}/g2mus"
it = []; add = lambda f, at, g, x="": it.append((f"{G}/{f}.wav", at, g, x))
add("bell", 0.05, -6, f",atrim=duration={K['up'] - 0.1},afade=t=out:st={K['up'] - 0.4}:d=0.3")   # the alarm rattles
add("yawn", 0.9, -10, ",atrim=duration=1.2,afade=t=out:st=0.9:d=0.3")
add("cartoon_pop", K["up"] + 0.35, -12)
add("blanket_whoosh", K["grab"] - 0.05, -2); add("rubber_stretch", K["grab"] + 0.3, -6); add("cartoon_slide_whistle", K["grab"] + 0.45, -6); add("boing", K["grab"] + 1.25, -6)
add("cartoon_pop", K["plead"] + 0.2, -12); add("magic_sparkle_shimmer", K["plead"] + 0.2, -16, ",atrim=duration=2,afade=t=out:st=1.5:d=0.5")
add("rubber_band_snap", K["run"], 0); add("cartoon_pop", K["run"] + 0.05, -12)
add("running_footsteps", K["run"] + 0.1, -6, f",atrim=duration={K['office'] - K['run'] - 0.2}")
for i in range(5): add("wooden_creak", K["run"] + 0.7 + i * 0.25, -14, ",atrim=start=1.5:duration=0.22,asetpts=PTS-STARTPTS")   # the bed's little steps
add("door_slam", K["office"] - 0.25, -4); add("fast_whoosh", K["office"] - 0.15, -6)
add("office_ambience", K["office"], -10, f",atrim=duration={END - K['office']},afade=t=in:d=0.2")
add("keyboard_typing", K["office"] + 0.1, -9, f",atrim=duration={K['reveal'] - K['office'] + 0.4}")
add("record_scratch", K["reveal"] + 0.05, -6); add("cartoon_pop", K["reveal"] + 0.6, -12)
add("running_footsteps", K["boss"] - 0.6, -9, ",atrim=duration=0.9,asetpts=PTS-STARTPTS")
add("cartoon_pop", K["boss"] + 0.35, -12)
add("yawn", K["move"] + 0.45, -4, ",atrim=duration=1.4,afade=t=out:st=1.1:d=0.3"); add("cartoon_pop", K["move"] + 1.15, -12)
add("snoring", K["sleep"] + 0.1, -6, f",atrim=duration={END - K['sleep'] - 0.1}")
add("snoring", K["sleep"] + 0.9, -10, f",asetrate=48000*0.85,aresample=48000,atrim=duration={END - K['sleep'] - 0.9}")
args, fl = ["ffmpeg", "-v", "error", "-y"], []
for i, (f, at, g, x) in enumerate(it):
    args += ["-i", f]; d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{x},volume={g}dB,adelay={d}|{d}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(it))) + f"amix=inputs={len(it)}:normalize=0,alimiter=limit=0.8:level=false,apad,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/mb_sfx.wav"], check=True)
dips = f"volume='if(between(t,{K['reveal']},{K['reveal']+0.6})+between(t,{K['move']},{K['sleep']}),0.35,1)':eval=frame"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{M}/happy.mp3", "-i", f"{S}/mb_sfx.wav", "-filter_complex",
  f"[0]aresample=48000,aformat=channel_layouts=stereo,atrim=duration={END},loudnorm=I=-24,{dips},afade=t=in:d=0.3,afade=t=out:st={END - 1.2}:d=1.2[m];"
  f"[m][1]amix=inputs=2:normalize=0,alimiter=limit=0.8:level=false,apad,atrim=duration={END}[out]", "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(it), "layers")
