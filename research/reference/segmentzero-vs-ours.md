# Our first two kit Shorts vs Segment Zero (2026-12-14)

Compared: our obelisk.mp4 and pyramid-white.mp4 against their top reels:
- Dg2L2artGM2: D-Day story, 84.5K plays.
- Dg5KvmhtiMb: layers, 231K plays.
- Dg2Rmget7Iy: camera rig, 103K plays.

Method: same script as `segmentzero-stats.json` (6 fps), plus edge detail and shadow/highlight share (3 fps). Side-by-side stills are in the scratchpad (not stored, because they contain their frames).

| Measure | Their top 3 | Our obelisk | Our pyramid |
|---|---|---|---|
| Seconds between big visual changes | 0.8–1.4 | 3.4 | 7.1 |
| Camera/scene motion (median) | 5.6–11.3 | 1.8 | 1.7 |
| Contrast (luma std) | 45–64 | 34 | 32 |
| Deep-shadow share of the frame | 25–36% | 14% | 6% |
| Warmth (R−B) | 2–23 | 71 | 47 |
| Edge detail | 5.5–9.5 | 5.4 | 3.9 |

## What the numbers and the frames say
1. **Too slow.** They change the picture about every second; we change it every 3–7 s. Their camera moves 3–6× more. We locked cameras to avoid flicker and lost the life.
2. **Too flat and too orange.** We have half their contrast and a third of their shadows, and we are 3× warmer, so everything is orange sand on orange sand. They use deep shadows, a cool sky and blue shadows against warm light (teal-orange), plus night scenes with one practical light (lighthouse, flashlight, lamp).
3. **Empty sets.**
   - Their frames are packed with props: barbed wire, lighthouse, rails, crates, trees, water tower, sandbags.
   - Ours show big flat planes: a smooth pyramid is two triangles, and the quarry is bare ground.
   - Their edge detail is up to 2.4× ours.
4. **Characters don't act.**
   - Theirs are big, outlined, in costume (helmets, gear), holding things (flashlight, map, rope) and doing something in every shot.
   - Ours are small paper cutouts in two or three poses and mostly stand still. In the wides they are specks.
5. **Narration over scenery, not a story.** The D-Day reel follows people on a mission, and the facts come through what they do. Ours describes a monument.
6. **The hook is a monument, not an action.** They open mid-action (soldiers swimming at night) or on a claim over their best shot. Ours opens on a still stone and a caption.
7. **No recurring face.** Their pilot or soldier characters are the brand. Our Shorts have no Cave Talk character at all, though the channel's identity is the cavemen.
8. **Voice.** Their narration is lively and human. Our Kokoro voice is flat. A better voice needs an ElevenLabs key or vidIQ credits (1 credit left).

## Fixes, in order of impact per hour
1. **Pace and motion:**
   - 15–25 shots in 30 s, with inserts (hands, tools, map).
   - Every shot gets a real move (dolly, orbit, crane).
   - Fix the sprite shimmer at its root (mipmapped sprite textures, ssaa 3 only on close moving shots) instead of locking the camera.
2. **Light and grade:**
   - A cooler sky and ambient light with warm key light.
   - Darker shadows (lower hemisphere fill).
   - Contact shadows under every object.
   - One night or torch-lit scene per Short.
   - A teal-orange grade.
   - Bloom on bright points.
   - Target contrast about 45 and 25% deep shadow.
3. **Set dressing:** a reusable prop pack for the kit (ropes, baskets, ramps, scaffolds, tents, tools, rubble, palms, rock piles, banners) and textured surfaces (block joints and wear on the casing).
4. **Characters:**
   - Simple 3D bodies with the flat face as a decal, with an outline.
   - More poses: point, carry, look up, fall, run, sit.
   - Head cloths and costumes.
   - Close-ups in at least a third of the shots.
5. **Story through a character:** a worker or our caveman guide lives the event (spots the crack; pulls the casing off). Facts are said over the action.
6. **Hook:** open on the most dramatic moving moment (the crack, or blocks raining down the white pyramid), then rewind.
7. **Brand:** a Cave Talk caveman as the recurring guide who reacts big in close-up (frame 0 face plus the claim).
8. **Voice:** a more human TTS when a key or credits are available. Meanwhile, use faster delivery and more pauses for punch.
