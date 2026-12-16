# Production standard for kit videos (from a frame-by-frame study of Segment Zero, 2026-12-14)

The reference is the owner's second link: the Segment Zero account, and above all its D-Day story reel (Dg2L2artGM2) and the pilot reel (Dg5AlICN8KB). We study and match the craft, never their characters, scenes or scripts (CLAUDE.md rule).

Measured with OpenCV at 15 fps (`shots.py` in the scratchpad): shot boundaries, camera move per shot (dense optical flow), and light per shot (shadow and highlight colour).

## What the reference actually does
| | D-Day story (84.5K) | Pilot (5.8K) | Our 10 s test |
|---|---|---|---|
| Shots | 36 in 62 s | 18 in 27 s | 3 detected in 10 s |
| Median shot length | 1.7 s | 1.1 s | 3.3 s |
| Shots with a camera move | 69% | 33% (the camera rides with the moving plane) | 0% measurable |
| Mean brightness (0–255) | 90–120, day shots up to 160 | 107–226 | 35–80 |
| Shadow colour | tinted, never black: teal (21,67,76), warm brown (27,20,12) | blue-violet (41,34,60) | black (1,1,3) |
| Highlight colour | cream (227,223,205), warm (252,231,173) | peach (244,217,186) | dim (103,102,73) |

**Camera vocabulary** (D-Day, by count): crane up/down (most common), push-in, track left/right, pull-out reveals, a few holds on dialogue moments, and one long 6 s tracking shot over the main action. Lenses run from wide and low near the ground to close and shallow with a blurred background.

**Cuts** are mostly hard cuts on the narration's phrases. A white flash is used rarely, as a punctuation mark. There is no blur on every cut.

**Characters**, from full-resolution crops:
- They are not 3D models. They are detailed 2D illustrations with clean even ink lines, white round heads and expressive brows and lids. They have costume detail: straps, pouches, goggles, glasses, bow tie, hair.
- They stand in a fully 3D, realistically lit world as cut-out cards. The cards take the scene's light, shadow, rim light and depth of field.
- They are animated as puppets: body parts move separately and faces swap expressions.
- This 2D-illustration-in-3D-world mix is the core of the look.

**Sets:**
- Real materials: wood grain, paper map, glass bottles, brick, water.
- A practical light in most interior or night shots (lamp, lighthouse, flashlight).
- Depth layers: a foreground object, the subject, and a background blurred by depth of field.

**Sound:** a warm human narrator, continuous; a music bed throughout; −14 LUFS with an even loudness range (LRA 1.7).

## What changes in our process
1. **Characters become 2D illustrated puppets in the 3D world.** This replaces the capsule 3D figures and the crude paper dolls.
   - Each character is drawn in code as layered vector art (SVG to canvas): our own designs, ink-lined, with costume detail.
   - The parts are separate (head, torso, upper and lower arms, hands, legs), so they can be animated as puppets.
   - The cards are lit by the scene: they receive shadows, cast shadows, catch the rim light and blur with depth of field.
2. **Animation becomes keyframed with easing, overlap and follow-through.** That means:
   - idle breathing, blinks and head tilts;
   - expression changes timed to words;
   - walk cycles;
   - anticipation before big moves, so nothing snaps.
3. **Lighting is brighter and tinted.**
   - Image-based ambient light from a three.js environment map, plus soft shadows, tuned ambient occlusion, bloom and a proper colour grade in a shader.
   - Targets per shot: mean brightness 90–150; shadows tinted teal or blue, never black; highlights warm cream.
   - Night shots stay readable, lifted by moonlight fill and one practical light.
4. **Camera: a shot list driven by the narration's word timings.**
   - Median shot 1.5–2 s, and at least 65% of shots move: crane, push-in, track, pull-out reveal, low wide angle, close shallow focus. One long tracking shot per video.
   - Subject-locked tracking for anything that moves.
   - Hard cuts on the phrases, a white flash only as punctuation, and real motion blur on fast moves (several sub-frames averaged).
5. **Every shot is composed in three depth layers:**
   - foreground props (crates, wire, grass, sandbags) partly out of focus;
   - the subject on a third line;
   - a detailed background with atmospheric haze.
6. **Voice: a human-sounding narrator with word-level timestamps.**
   - The best option is an ElevenLabs key (its timestamps give exact cut points). The local Kokoro voice stays robotic.
   - Music is a CC0 or CC BY cinematic bed from Openverse, ducked under the voice.
   - Sound effects are layered and placed on the exact frames.
7. **Workflow with check points:**
   1. Script and voice.
   2. Shot list (JSON).
   3. **Five style frames** for the owner to approve.
   4. A half-resolution animatic, checked against the numbers above.
   5. The final render: 1080×1920, 30 fps, ssaa 2, full post-processing.
   6. Quality checks: shot statistics against the reference, brightness and tint, flicker, loudness, and lip and word sync.
   Speed is not traded for quality; a 30 s final may take an hour or more to render.

# Story Shorts standard (owner's decision, 2026-12-16)
Sources: `ricks-clips-study.md` (the 5 most-viewed Rick's Clips Shorts, 16M-36M views) and `cartoon-shorts-method.md` (the "every frame from code" tutorial). Where this section conflicts with the Segment Zero section above (shot length, hard cuts), this section wins for story Shorts.

**Format**
1. 45-65 s. The narrator speaks from 0.0 s, at about 3.4-3.8 words a second, warm storyteller voice (Chatterbox voice D). No intro music, no follow line spoken at the end.
2. Story in 7 beats: strange act or paradox (first sentence, frame 0 shows it already happening) -> "You see" + setting -> someone powerful doubts or laughs (2-3 funny quoted lines) -> escalation with time markers -> the doubters are proved wrong (big set piece) -> "You see" + the real mechanism with an everyday comparison and a look-inside cutaway -> a short ironic payoff line.
3. A real, checked fact underneath; invented scenes and dialogue on top are fine but are noted as dramatisation in publish.md.

**Picture**
4. Camera moving in >= 90 % of frames (measured), within rule 13: >= 16 frames per move, <= 2 degrees of turn per frame. No whip-pans, no zoom punches.
5. Change places with cross-dissolves (0.4-0.6 s) or camera travel; hard cuts only inside a place, and few (<= 18 in a minute).
6. Something new and visible every 2.5 s, and one sound-off visual gag per sentence (rule 14).
7. Gestures in three beats (anticipation, action, settle, using puppet blend); nobody on screen frozen for more than 12 frames; the world reacts to every big event.
8. Captions: one word at a time, white, bold, black outline, centred at about 47 % of the height. No yellow keywords, no title cards; small in-world labels (years, names) are fine.
9. Brightness: no frame with more than 35 % near-white pixels.

**Sound**
10. Music about 25-30 LU under the voice; real recordings for effects (real-sound skill); master -14 LUFS.

**Checks** (run before sending): `python3 research/reference/story_check.py video.mp4` must pass all 5 rules (length, moving frames, hard cuts, near-white, 1 fps novelty), plus the brightness flicker scan, loudness, and a 1 fps contact sheet looked at by eye. Characters: check face shading on turns and that seated heads don't sink into seats.
Baseline: the first Antikythera Short (25 s) failed 3 of 5 (length, 88 % moving, two alike seconds at 24 s).
