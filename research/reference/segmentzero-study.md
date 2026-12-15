# Study: Segment Zero reels (Instagram @segmentzerostories), 12 reels, 2026-12-14

Why: the owner's pyramid video got 7 views. Segment Zero makes 3D story Shorts "built in code with Claude" (Three.js-style, close to our kit) and claims 67.6M views on 44 YouTube Shorts (their claim, unverified).

Method:
- All 12 reels visible without login were downloaded and watched as 1 fps contact sheets, plus larger stills of the D-Day story.
- Measured with ffmpeg/numpy at 6 fps (90×160 px); numbers in `segmentzero-stats.json`:
  - motion = median frame-to-frame luma change;
  - "cuts" = frame changes above 28/255, so whip-blurs and caption pops count too: treat it as visual-change rate, not edit count;
  - warm = mean R−B;
  - top_vs_bottom = sky brightness minus ground.

This is for learning technique only. Do not copy their characters, scenes, assets or videos (CLAUDE.md rule).

## The 12 reels (Instagram plays: verified from the profile grid on 2026-12-14; likes and comments from the page)
| Reel | Plays | Likes / comments | Length | What it is |
|---|---|---|---|---|
| Dg5KvmhtiMb | **231K** | 4,938 / 5,866 | 33 s | "This Short made €638": tank-and-hedgehog shot peeled into 7 layers (SHAPES, CLAY, SUN, COLOUR, PEOPLE, AIR, CAMERA), then the money wall |
| Dg2Rmget7Iy | **103K** | 1,391 / 3,583 | 25 s | "This Short 4.8M views": camera pulls *outside the frame* to show the virtual camera crane, code overlays per element |
| Dg2L2artGM2 | **84.5K** | 1,600 / 231 | 62 s | **Pure history story**: D-Day beach sand samples (soldiers swim ashore at night, take sand in tubes, the map, peat, the carpet-laying tank) |
| Dg3UDrrtw3e | 41.6K | 776 / 861 | 41 s | "Which of my Shorts made the most money?": a race of their vehicles, 1 metre = €1 |
| Dg4lzZctGnh | 17.4K | 276 / 280 | 33 s | Snowball = my channel, growing with views |
| Dg2vOEINy4A | 6.2K | 132 / 82 | 32 s | "Every bolt is code": tank explodes apart into parts |
| Dg5AlICN8KB | 5.8K | 82 / 51 | 27 s | Pilot in a biplane over worlds from the pack |
| Dg2c3jct1wp | 3.2K | 50 / 13 | 34 s | Character flies through many pack worlds (fastest editing, 0.3 s visual changes) |
| Dg2XBcqtrb4 | 2.6K | 29 / 17 | 34 s | Studio/editor showcase, layers PAINT, LIGHT, COLOR |
| Dg4v-1Bt6Sb | 2.3K | 31 / 27 | 62 s | Tank-doormat story clip, then a long "2 months / scripts / checks" pitch |
| Dg7hwdPtg9Y | 1.7K | 12 / 6 | 33 s | Same 7-layer peel as the 231K one, on a town scene (a repeat flops) |
| Dg2p96Zt5Mf | 684 | 7 / 0 | 37 s | "FREEZE" stopped-time gimmick, chaotic |

## What separates the winners from the flops
1. **One clear idea that can be seen.**
   - Winners have one visual gimmick that explains itself: peel one shot into its layers; pull the camera outside the frame; a race whose distance is money; a snowball that grows. The story Short has one mystery: why did they steal sand?
   - Flops are montages ("look at all these worlds"), chaos (FREEZE) or a repeat of a winner.
2. **The first frame is a finished, beautiful shot plus a claim.**
   - "This Short made €638" over the hero shot.
   - "4.8M views" over the train.
   - The D-Day story opens mid-action: soldiers swimming in a night sea.
   - No logos, no title card, no slow start.
3. **Pace is fast but readable.**
   - The visual changes about every 0.8–1.5 s in the winners. The 0.3 s reels did worse, so faster is not better.
   - One clause of narration per shot.
4. **The story Short is the most relevant model for us.**
   - It got 84.5K with no pitch until the last 4 s.
   - It runs 62 s and holds because every 2–4 s there is a new image tied to the words: map, peat, tank, carpet.
5. **The ending is a comment trigger** ("Comment ZERO", with a fake comment box). It drives thousands of comments (5,866 on the top one), which pushes reach. Ours could be a question, e.g. "Comment WHITE if you knew".

## Camera (what they do)
- **Low and close.**
  - Ground-level lens beside tank tracks, rails and hedgehogs, with big foreground objects (the hedgehog fills 40% of frame).
  - Wide lens, so near things look huge.
  - Characters' faces fill 40–70% of frame in close-ups.
- **Always moving, slowly.**
  - Gentle dolly or orbit on every shot (median motion 8–12 on the winners; 27 on the chaotic flops).
  - Push-ins on faces when they react.
  - Slow orbit around the hero object.
- **Transitions are camera moves, not effects.**
  - Whip pan with heavy motion blur between scenes (D-Day 0:07; train 0:09).
  - White cloud or fog wipes (biplane).
  - Match cut: toy tank on the map, then the real tank on the beach (D-Day 0:10 to 0:14).
- **Top-down inserts** for explanation: the map with red arrows, the sand-tube diagram (PEAT / SAND).
- **The "pull out of the frame" reveal**: the camera crane is shown inside the scene (103K reel).
- **Crane down / descending** onto the beach for scale; high wide establishing shots are rare and short.

## Lighting (their 7 layers name it: SUN 4096×4096 shadow map; AIR = fog, haze, sun rays; CAMERA = focus, glow, colour grade)
- **Golden-hour sun**, low and from the side or back: long soft shadows and rim light on every object.
  - Most reels are warm (R−B +16 to +33).
  - Night scenes are cool teal with one warm light source (lighthouse beam, flashlight, desk lamp).
- **Practical lights in frame**: a green banker's lamp in the war room, a lighthouse beam, a glowing flashlight. Each scene has one bright warm point.
- **Haze / fog / sun rays** give depth: far things fade to sky colour.
- **Depth of field**: backgrounds blurred on close shots (focus layer).
- **Glow (bloom)** on lights and highlights.
- **Colour grade**: saturated but not neon (saturation 0.28–0.47). Teal-orange in the story Short.
- Sky brighter than ground (top_vs_bottom +14 to +50): characters read against a light sky.

## Characters
- Flat 2D cartoon faces (round white heads, thick outline, big simple expressions) on simple 3D or billboard bodies. **This is the same idea as our kit's `person()` sprites**, so our approach is right.
- Faces change expression each beat (smirk, shock, smile, worried) and are shown big.

## Captions and type
- One or two words at a time, centred slightly below the middle (about 62–68% down), heavy rounded sans (Montserrat-like Black), white with a dark outline and shadow, the key word in **yellow**.
- Big number cards: a huge yellow number plus a small white label ("44 SHORTS", "€10,223", "2 MONTHS").
- Tiny source line under a stat ("YouTube Studio, Oct 26 – Dec 5, my results, not a promise"), the same as our verified/estimate labels.
- Small brand watermark at top centre ("SEGMENT ZERO").

## Sound
- Constant voiceover (fast and warm) plus a music bed. Loudness measured on the D-Day story: −14.1 LUFS, LRA 1.7 (very even, compressed). This matches our −14 target.
- Measured 2026-12-15 (faster-whisper word times, librosa on the full mix):
  - The D-Day story narrator talks at 4.0 words/s, and no pause is longer than 0.6 s. The pilot and creator reels run 2.0–2.7 words/s. Our Ghost Army voice ran 2.4 words/s.
  - The music sits only 4–5 dB under the voice, steady and never fully ducked out.
  - The beds are beat-driven: 117–161 BPM, strong percussion and bass, bright highs. They aren't jazz or pizzicato.
  - The closest match we've made: VoxCPM2 with the instruct "fast-talking, energetic American male storyteller…", pauses trimmed to 0.22 s, atempo 1.06 (3.96 words/s), over tyops "Inspiring Dramatic Beat #05" (CC BY 4.0).

## Lessons for The Cave Talk (pyramid and kit)
1. Make **vertical 25–40 s Shorts**, not a 2-minute 16:9 video, while the channel is small.
2. **Frame 0 is the best shot**, with a 3–5 word claim or question on it. For the pyramid: the white-casing pyramid shining, "It was WHITE."
3. **One mystery per Short**, paid off at the end (D-Day model): why white? How did 2.3M blocks go up? Where did the casing go?
4. Show **a new image every 1–1.5 s, or a new shot every 2–4 s** tied to the narration. Use our existing sets: quarry, Nile, sledge, inside, ramps.
5. **Camera**:
   - Low wide lens near props (sledge, blocks) with a slow move.
   - Whip-pan blur between sets instead of cuts.
   - A top-down papyrus map insert.
   - A match cut from a model block to the real one.
   - Lock off only where flicker forces it (kit rule).
6. **Lighting in the kit**:
   - Keep golden-hour side sun.
   - Add one warm practical light per scene (torch inside the pyramid).
   - Fog for depth.
   - Fake depth-of-field (blur the far layer) and light bloom on highlights.
   - A teal-orange grade.
7. **People**: our flat faces, big (40%+ of frame) and changing expression per beat.
8. **Captions**: 1–2 words at a time, key word in yellow.
9. **End on a comment question**, not a fade out.
10. **Don't repeat a winning gimmick unchanged** (their repeat dropped from 231K to 1.7K).
