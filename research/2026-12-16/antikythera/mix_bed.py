"""Mixes hf/assets/audio/bed.wav for "The Ancient Greek Computer": action-drums music held under the narration, plus effects on the word anchors.
Music: "Mystery & Adventure theme" by tyops (freesound 264873, CC BY 4.0, credited in publish.md). Effects: earshot (made locally, no licence needed)."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]
S = "/tmp/claude-0/s/637528003540/scratchpad"; A, G, G2 = f"{S}/aksnd", f"{S}/ga_snd", f"{S}/g2snd"
it = []; add = lambda f, at, g, x="": it.append((f, at, g, x))
sea_end = K["gears"]
add(f"{A}/underwater_ambience.wav", 0, -6, f",atrim=duration={sea_end},afade=t=in:d=0.05,afade=t=out:st={sea_end - 0.25}:d=0.25,lowpass=f=1600")
add(f"{A}/deep_cinematic_impact_boom.wav", 0.0, 0)                                      # frame 0 impact
add(f"{G}/amb_soft_low_thump.wav", K["hook.computer"], -6)
for i in range(6): add(f"{A}/air_bubbles.wav", 0.6 + i * 1.25, -10 - (i % 3) * 2)           # diver bubbles
add(f"{A}/metal_scrape.wav", K["found.bronze"] + 0.2, -10)
for c in ["found", "gears", "mech", "built"]: add(f"{G}/amb_fast_whip_swoosh.wav", K[c] - 0.1, -6)
add(f"{G2}/fast_whoosh.wav", K["gears.dozens"] - 0.1, -8)
# gears: clockwork ticking from "dozens" to the end of the gear shots; a crank ratchet while the Greek turns the handle
t = K["gears.dozens"]
while t < K["gears.end"] + 0.1: add(f"{A}/clockwork_gears_ticking.wav", t, -9, ",atrim=duration=0.3"); t += 0.32
add(f"{A}/camera_shutter.wav", K["gears"] + 0.4, -12)
add(f"{A}/ratchet_crank.wav", K["mech.ancient"], -6, ",atrim=duration=1.0")
t = K["mech.ancient"] + 1.0
while t < K["mech.sun"]: add(f"{A}/clockwork_gears_ticking.wav", t, -7, ",atrim=duration=0.2"); t += 0.18
t = K["mech.ancient"]
while t < K["mech.eclipses"] - 0.3: add(f"{A}/metal_click.wav", t, -6); t += 0.25
add(f"{A}/magic_shimmer.wav", K["mech.antikythera"], -12, ",atrim=duration=1.6,afade=t=out:st=1.1:d=0.5")
# the eclipse: a deep boom, a shimmer that swells, the music dips
add(f"{G}/ding.wav", K["mech.eclipses"], -6, ",atrim=duration=1.0,afade=t=out:st=0.6:d=0.4"); add(f"{A}/deep_cinematic_impact_boom.wav", K["mech.eclipses"] + 0.3, 2); add(f"{G}/amb_soft_low_thump.wav", K["mech.eclipses"] + 0.3, -2)
add(f"{A}/magic_shimmer.wav", K["mech.eclipses"] + 0.3, -6, f",atrim=duration={K['built'] - K['mech.eclipses'] + 0.7},afade=t=in:d=0.3,afade=t=out:st={K['built'] - K['mech.eclipses'] + 0.4}:d=0.3")
add(f"{G}/amb_soft_low_thump.wav", K["built.computer"], -6)
add(f"{G}/ding.wav", K["follow"] + 0.3, -14, ",atrim=duration=0.8,afade=t=out:st=0.5:d=0.3"); add(f"{G2}/cartoon_pop.wav", K["follow"] + 0.55, -10)
for c in ["found", "gears.dozens", "mech", "built"]: add(f"{G}/type.wav", K[c] + 0.15, -16, ",atrim=duration=0.25")
args, fl = ["ffmpeg", "-v", "error", "-y"], []
for i, (f, at, g, x) in enumerate(it):
    args += ["-i", f]; d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{x},volume={g}dB,adelay={d}|{d}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(it))) + f"amix=inputs={len(it)}:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/ak_sfx.wav"], check=True)
vargs, vf = ["ffmpeg", "-v", "error", "-y"], []
for i, s in enumerate(T["scenes"]):
    vargs += ["-i", f"hf/assets/audio/{s['id']}_1.wav"]; d = int(s["start"] * 1000)
    vf.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]")
vf.append("".join(f"[v{i}]" for i in range(len(T["scenes"]))) + f"amix=inputs={len(T['scenes'])}:normalize=0,apad,atrim=duration={END}[vo]")
subprocess.run(vargs + ["-filter_complex", ";".join(vf), "-map", "[vo]", f"{S}/ak_vo.wav"], check=True)
dip = f"volume='if(between(t,{K['mech.eclipses'] + 0.3},{K['mech.eclipses'] + 1.1}),0.4,1)':eval=frame"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/akmus/adventure.mp3", "-i", f"{S}/ak_vo.wav", "-i", f"{S}/ak_sfx.wav", "-filter_complex",
  f"[0]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-25,{dip},afade=t=in:d=0.6,afade=t=out:st={END - 1.8}:d=1.8[m];[m][1]sidechaincompress=threshold=0.04:ratio=3:attack=25:release=250:makeup=1[md];"
  f"[md][2]amix=inputs=2:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]", "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(it), "layers")
