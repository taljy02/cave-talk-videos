# Production direction standard + what this team can actually make

## Scene block (one per scene; every field filled or "none — because …")

```
SCENE n · t=start–end s · purpose (setup/escalate/reveal/payoff)
CAMERA   shot size (ECU/CU/MCU/MS/WS/EWS) · angle (eye/low/high/top/dutch) · framing & subject position (thirds, headroom)
         move (static/push-in/pull-out/pan/tilt/track/whip/crash-zoom/shake) · speed & easing (e.g. 1.0→1.4 zoom over 0.6 s, ease-out)
         lens feel (wide 18mm exaggeration / 50mm natural / 85mm compression) · depth (foreground layer? blur?) · focus change
         WHY this move (or why it's static)
LIGHT    key direction, mood, colour temperature; what changes during the scene
VISUAL   set, props, characters' poses/expressions, VFX/particles, motion graphics, on-screen text (exact words, size, position, timing)
SOUND    VO line + voice/delivery · SFX with time stamps and layers (e.g. 0.00 low boom + 0.02 cloth whoosh + 0.10 ding) ·
         ambience bed · music (cue in/out, energy, key change) · silence (where and how long) · ducking & mix notes
EDIT     shot length, cut type (hard/match/smash/J-cut/L-cut), rhythm, pattern interrupt, what the cut reveals
AI PROMPTS (only if a scene is generated): image prompt, video prompt — style-locked to the brand guide
```

Bad (rejected): "zoom in", "add music", "show footage", "dramatic sound". Good: "0.6 s crash-zoom 1.0→1.5 on Bru's
face, ease-out, timed to the 'cha-ching'; hold 0.4 s static so the reaction reads."

Restraint is a skill: a static shot on a punchline often beats a move; silence before a reveal beats a riser.
Mix target for Shorts: -14 LUFS integrated, true peak -1.5 dB, VO always intelligible over SFX (duck music 6–9 dB).

## Feasibility — Cave Talk's real toolset (check every instruction against this)

| Tool | What it can do | Limits |
|---|---|---|
| Stickman engine (`~/stickman-20s`, `make_short.mjs`, `render.mjs`, `shorts.mjs`) | Hand-drawn boiling-line 2D at 1080×1920/24fps; cast: tok, bru, ona, kip, dun (cavemen) + boy, guy, crush, mum, teacher, lady; poses (arms/legs angles, lean, rot), faces (eyes dot/wide/lid/squint/closed, brows, mouths smile/grin/o/frown/grimace/chew/wobbly), props (fire, spear, lizard, rabbit, haunch, slab, boulder), `cam()` pan/zoom, popText, stars, split-screen panels | Every new prop/background is hand-coded (~20–60 lines each); no lip-sync, no 3D, no real footage; complex crowds are expensive |
| Kokoro TTS (local) | Voices am_michael (announcer), am_puck (young), am_onyx (deep, pitch-shifted), bm_lewis (old) | Robotic edge on long lines; keep lines < 3 s |
| Audio library + `shorts_audio.py` | Kenney packs, swishes, slide whistle, squeaks, evil laugh, synthesized dings/slaps/whooshes/sweeps | No licensed music library — music must be CC (credit in description) or synthesized |
| vidIQ | trend/keyword/video metadata, channel analytics, AI video/image/voice generation (paid credits) | ~150 credits/month; AI video costs a lot — quote before using |
| Buffer | schedules to YouTube/TikTok/Instagram | YouTube max 2/day; free plan 10 queued |

Feasibility verdict per scene: **easy** (reuses existing code) / **medium** (new prop or background) / **hard** (new
character rig, crowds, complex physics) + time estimate. Full estimate rules (per-task hours, budget 8 h, simpler alternative): gates.md §8.
Licensing: no copyrighted music, footage, characters, logos, or real people's likeness/name implying endorsement.
