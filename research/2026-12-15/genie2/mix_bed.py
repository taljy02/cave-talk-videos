"""Mixes hf/assets/audio/bed.wav for the genie Pt. 2 Short: a light happy music bed plus comic effects on the beats.
Music: "Cute Happy Background Music" by Seth_Makes_Sounds (freesound 666720, CC0). Effects: earshot (made locally)."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]
S = "/tmp/claude-0/s/637528003540/scratchpad"; G, M = f"{S}/g2snd", f"{S}/g2mus"
it = []; add = lambda f, at, g, x="": it.append((f"{G}/{f}.wav", at, g, x))
for k in range(6): add("rub", 0.0 + k * 0.12, -12, ",atrim=duration=0.14")          # rubbing the lamp
add("magic_poof_smoke", K["poof"] - 0.05, -2); add("magic_sparkle_shimmer", K["poof"], -14, ",atrim=duration=2,afade=t=out:st=1.4:d=0.6")
add("cartoon_pop", K["w1"], -12)                                                       # bubbles pop in
add("finger_snap", K["granted1"], -4); add("magic_sparkle_shimmer", K["granted1"], -12, ",atrim=duration=1.4,afade=t=out:st=1:d=0.4")
add("cash_register_chaching", K["rain"] - 2.0, -4, ",atrim=start=1.9,asetpts=PTS-STARTPTS")
for i in range(5): add("coins_falling", K["rain"] + 0.2 + i * 0.35, -14 - i)
add("footsteps", K["tax"] - 0.6, -8, ",atrim=start=2.4:duration=1.2,asetpts=PTS-STARTPTS")
add("cartoon_pop", K["taxsay"], -12); add("paper_rustle", K["sweep"], -8); add("fast_whoosh", K["sweep"] + 0.2, -8)
add("sad_trombone", K["one"] + 0.1, -6, ",atrim=duration=1.5,afade=t=out:st=1.2:d=0.3")
add("cartoon_pop", K["w2"], -12)
add("finger_snap", K["granted2"] + 0.1, -4); add("magic_poof_smoke", K["goat"] - 0.1, -2); add("boing", K["goat"] + 0.15, -8)
for i in range(3): add("chewing_crunch", K["goat"] + 0.5 + i * 0.25, -10, ",atrim=duration=0.25")
add("goat_bleat", K["baa"] - 0.05, 0)
add("cartoon_pop", K["dont"], -12)
for i in range(4): add("chewing_crunch", K["final"] + 0.1 + i * 0.3, -12, ",atrim=duration=0.25")
args, fl = ["ffmpeg", "-v", "error", "-y"], []
for i, (f, at, g, x) in enumerate(it):
    args += ["-i", f]; d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{x},volume={g}dB,adelay={d}|{d}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(it))) + f"amix=inputs={len(it)}:normalize=0,alimiter=limit=0.8:level=false,apad,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/g2_sfx.wav"], check=True)
# music: steady and light, a quick dip for the sad trombone and the goat reveal, out at the end
dips = f"volume='if(between(t,{K['one']},{K['w2']})+between(t,{K['goat']-0.1},{K['baa']+1}),0.35,1)':eval=frame"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{M}/happy.mp3", "-i", f"{S}/g2_sfx.wav", "-filter_complex",
  f"[0]aresample=48000,aformat=channel_layouts=stereo,atrim=duration={END},loudnorm=I=-24,{dips},afade=t=in:d=0.3,afade=t=out:st={END - 1.2}:d=1.2[m];"
  f"[m][1]amix=inputs=2:normalize=0,alimiter=limit=0.8:level=false,apad,atrim=duration={END}[out]", "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(it), "layers")
