"""Mixes hf/assets/audio/bed.wav for the Ghost Army Short: action-drums music held steady under the narration (reference balance), plus effects on the word anchors.
Music: "Fox Hunting (Action Drums)" by NightWolfCFM (freesound 439379, CC BY 4.0, credited in publish.md). Effects: earshot (made locally, no licence needed)."""
import json, subprocess
T = json.load(open("timing.json")); K = T["k"]; END = T["end"]; SC = {s["id"]: s for s in T["scenes"]}
S = "/tmp/claude-0/s/637528003540/scratchpad"; G = f"{S}/ga_snd"
it = []  # (file, at, gain_db, extra filter)
add = lambda f, at, g, x="": it.append((f"{G}/{f}.wav", at, g, x))
# hook: pump strokes while the tank swells, the hiss, then BOING + squeak on "rubber"
for k in range(5): add("pump", 0.05 + k * 0.35, -9)
add("inflate", 0.0, -12, ",atrim=duration=1.7,afade=t=out:st=1.4:d=0.3")
add("boing", K["hook.rubber"], -3); add("squeak", K["hook.rubber"] + 0.25, -8)
# whoosh on every shot cut (scenes.js cuts on these anchors)
cuts = ["fool", "fool.fool", "plan", "plan.fake", "artists", "artists.actors", "artists.set", "village", "village.inflatable", "village.trucks",
        "village.laundry", "sound", "sound.speakers", "sound.fifteen", "recon", "shows", "shows.shows", "secret", "ask"]
SETCH = ["plan", "artists", "artists.actors", "sound", "recon", "shows", "shows.shows", "secret", "ask"]  # location changes = whip pans in scenes.js
for c in cuts: add("whoosh", K[c] - 0.12, -13) if c not in SETCH else add("amb_fast_whip_swoosh", K[c] - 0.1, -6)
for c in ["hook.rubber", "fool.1944", "plan.fake", "village.eleven", "sound.blasted", "sound.fifteen", "shows.twenty", "secret.secret", "ask.ghost"]: add("amb_soft_low_thump", K[c], -10)  # zoom punches
# quiet room tone per location: birds + wind outside by day, a ticking clock in the war room (night keeps its crickets)
for a, b in [(0, K["plan"]), (K["artists"], K["sound"]), (K["recon"], K["shows"]), (K["shows.shows"], K["secret"]), (K["ask"], END)]:
    d = b - a; add("amb_morning_birds_chirping", a, -9, f",atrim=start={a % 15}:duration={d},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={d - 0.1}:d=0.1")
    add("amb_gentle_wind_outdoors", a, -12, f",aloop=loop=2:size=576000,atrim=start={a % 10}:duration={d},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={d - 0.1}:d=0.1")
for a, b in [(K["plan"], K["artists"]), (K["shows"], K["shows.shows"]), (K["secret"], K["ask"])]:
    x = float(int(a) + 1)
    while x < b: add("amb_clock_ticking", x, -16); x += 1
# cards: typewriter clack + ding
for c, w in [("fool.1944", 0.35), ("village.eleven", 0.35), ("sound.fifteen", 0.3), ("shows.twenty", 0.3), ("secret.fifty", 0.3)]:
    add("type", K[c], -15, f",atrim=duration={w}"); add("ding", K[c] + w, -17, ",atrim=duration=0.8,afade=t=out:st=0.5:d=0.3")
add("paper", K["plan"], -10)                        # map rustle
add("pop", K["artists.artists"] + 0.2, -10)          # star painted on
add("laugh", K["artists.actors"], -18, ",atrim=duration=0.7,afade=t=out:st=0.5:d=0.2")
add("inflate", K["village.trucks"], -12, ",atrim=duration=1.1,afade=t=out:st=0.8:d=0.3")
for k in range(3): add("pump", K["village.trucks"] + k * 0.35, -11)
add("squeak", K["village.laundry"] + 0.55, -9)       # the sergeant peeks
add("crickets", SC["sound"]["start"] - 0.2, -14, f",atrim=duration={K['recon'] - SC['sound']['start'] + 0.2},afade=t=in:d=0.3,afade=t=out:st={K['recon'] - SC['sound']['start'] - 0.2}:d=0.4")
# the speakers: big brass blast + looped tank rumble, rolling off into the distance
add("brass", K["sound.blasted"], -6)
add("tank", K["sound.blasted"], -5, f",aloop=loop=2:size=96000,atrim=duration={K['recon'] - K['sound.blasted']},afade=t=out:st={K['recon'] - K['sound.blasted'] - 1.2}:d=1.2,lowpass=f=1800")
add("plane", K["recon"] - 0.3, -13, ",lowpass=f=1400,afade=t=in:d=0.6")
for c in [K["recon.air"] + 0.1, K["recon.real"] - 0.1]: add("shutter", c, -5)
for i in range(22): add("pop", K["shows"] + 0.1 + i * 0.07, -20 - (i % 3))  # pins popping on the map
add("laugh", K["shows.shows"] + 0.15, -12)
add("stamp", K["secret.secret"], -1); add("paper", K["secret.secret"] - 0.6, -16, ",atrim=duration=0.6")
# ending: the tank sighs flat (slowed hiss + squeak), then a pop on the comment card
add("inflate", K["ask"] + 0.3, -9, ",areverse,asetrate=48000*0.8,aresample=48000,atrim=duration=2.1,afade=t=out:st=1.6:d=0.5")
add("squeak", K["ask"] + 1.9, -8); add("pop", K["ask.ghost"], -8)

args, fl = ["ffmpeg", "-v", "error", "-y"], []
for i, (f, at, g, x) in enumerate(it):
    args += ["-i", f]; d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{x},volume={g}dB,adelay={d}|{d}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(it))) + f"amix=inputs={len(it)}:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", f"{S}/ga_sfx.wav"], check=True)
vargs, vf = ["ffmpeg", "-v", "error", "-y"], []
for i, s in enumerate(T["scenes"]):
    vargs += ["-i", f"hf/assets/audio/{s['id']}_1.wav"]; d = int(s["start"] * 1000)
    vf.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]")
vf.append("".join(f"[v{i}]" for i in range(len(T["scenes"]))) + f"amix=inputs={len(T['scenes'])}:normalize=0,apad,atrim=duration={END}[vo]")
subprocess.run(vargs + ["-filter_complex", ";".join(vf), "-map", "[vo]", f"{S}/ga_vo.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{G}/foxhunt.mp3", "-i", f"{S}/ga_vo.wav", "-i", f"{S}/ga_sfx.wav", "-filter_complex",
  f"[0]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-27,afade=t=out:st={END - 1.8}:d=1.8[m];[m][1]sidechaincompress=threshold=0.05:ratio=2:attack=30:release=250:makeup=1[md];"
  f"[md][2]amix=inputs=2:normalize=0,alimiter=limit=0.7:level=false,apad,atrim=duration={END}[out]", "-map", "[out]", "hf/assets/audio/bed.wav"], check=True)
print("bed ok", len(it), "layers")
