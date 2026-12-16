# Notes: "every frame rendered from code" (TikTok, watched 2026-12-16)

Source: https://vm.tiktok.com/ZGd4vn3kg/ (owner's link). Imported through vidIQ (free import, no credits), studied here frame by frame and transcribed (faster-whisper small.en).
A 8 min 31 s landscape (1280x720) tutorial by a creator who makes cartoon Shorts with Claude. It shows how one 62 s Short (a rookie pilot on an aircraft carrier) was made: a Three.js world + flat cartoon characters, rendered with Remotion. It is the closest thing we have seen to our own pipeline.
All numbers below are what the video says or shows (verified from the transcript or frames) unless marked *our estimate*.

## The video itself (how it is made)
- Frame 0: the finished Short's cockpit shot; the first line is the claim "Every frame of this cartoon is rendered from code that Claude wrote."
- Promise in 10 s: "In the next nine minutes, I'll show you ... the steps, the rules that keep Claude honest, and the two mistakes that made it into the final video anyway." It also offers a free skill.
- 96 cuts in 8.5 min (about 5.3 s per shot, measured with ffmpeg scene detection), fastest in minutes 1-2 (23 cuts).
- Structure: 5 numbered steps, a recap card after each ("Recap: measure, write one table, tie gags to words"). Big rounded white cards, yellow numbers, dark ink text, blurred finished-Short footage behind.
- Ends on the two mistakes it promised (an open loop paid off), then a comment prompt ("Want a full build of one short next?").

## The method (5 steps)
1. **Turn taste into numbers.** Claude measured 35 Shorts from the style they chase (Rick's Clips):
   - the camera is moving about 3/4 of the time;
   - the average shot lasts under 4 s;
   - they almost never hard-cut: they fade, or the camera travels to the next thing.
   The numbers become targets, then tests.
2. **One table.** The script becomes one production table (16 rows), each row with exact frames, and **every gag is tied to a word, not a time** (the hand squeezes the handle on the word "squeezing"). When the real voice arrives, one timing file changes and every joke moves with its word.
3. **The world in code.** Three.js builds the scene, Remotion renders it (0.73 s a frame vs 6-10 s in Blender). Before any object is built, the set has a **one-page set sheet**: every part, its material, its light, and **at least 15 things that move**; the sheet is approved first, then the set is built in one go. Lit by a sun + sky inside the scene. A script checks every frame: **more than 35 % near-white pixels = the shot goes back.** Not Claude's: the sky (free photo), smoke (free stock footage), sound effects (free libraries + Navy recordings), the voice (recorded by a person).
4. **Characters.** Flat cards in a 3D world. Face always drawn from the front; to turn three-quarters the features slide to one side (the brain reads it as a turn). Hands are plain balls, even in close-ups (adding detail made it worse). Three acting rules:
   - every gesture has **three beats**: anticipation (a small move the other way), action, settle;
   - **nobody freezes**: everyone on screen breathes, sways or blinks; nobody holds still for more than **12 frames**;
   - **the world reacts** (a jet fires and the crew's caps fly off; the ace comes back from the sea with an octopus on him).
5. **Every note becomes a numbered rule with a test.** "Claude will tell you a shot is finished when it isn't."
   - Rule 13 (owner said "the camera moves too fast"): **at least 16 frames** to go from one framing to the next, **no more than 2 degrees of turn per frame**.
   - Rule 14 (the first 25 s must be stronger): **something new and visible at least every 2.5 s**, and **one visual gag per sentence that works with the sound off**. Test: one frame per second side by side; two alike in a row = rebuild that stretch.
- Who builds: the Short was split into 7 blocks, each built by its own agent; one model built, a second model reviewed every block against the measured style and returned one list of fixes.
- Sound: the voice on top, **music about 30 LU under it**; jet noise only when a jet launches.
- Cost: 62 s at 1080p took about 23 min to render on an RTX 3060 Ti; tests ran at half size; about 20 hours of clock time from script to video, about 7,700 new lines of code on an older character kit.
- Human jobs that stay human: the voice, and saying what is wrong.
- The two mistakes no check caught: (1) faces keep the same shading when characters turn; (2) seated characters' heads sink into the seat behind them. Both are now checks.
- Their free skill ("cartoon-shorts-kit", MIT, built from Mr Omi's "Claude Animated Shorts" skill) stops 4 times for the owner's OK: the idea, the script + voice, a still of the set, the video. The link is in the TikTok description (not visible through the import).

## What we already do the same way
Three.js world in an HTML render (HyperFrames instead of Remotion), flat illustrated characters (puppet.js), gags and cuts tied to the narrator's word timestamps (words.json -> K anchors), half-size animatic checks before the full render, a brightness flicker test, real recordings for sound (real-sound), "nobody frozen" partly (sway, head bob, blinks, eye darts).

## What we do differently and should change (proposals, not yet applied)
1. **Camera speed (their rule 13).** Our whip-pans turn 0.32 rad (18 degrees) in 0.2 s, about 3 degrees a frame, and zoom punches are 0.05 s. That breaks "<= 2 degrees per frame, >= 16 frames per move". Fix: whips over >= 16 frames, or replace whips with travelling camera moves and soft fades, as their reference style does.
2. **Hard cuts.** We hard-cut inside a location. Their measured style almost never hard-cuts. Fix: camera travels between framings, fades between places.
3. **Moving camera 3/4 of the time.** Several of our close shots are locked (we locked them to avoid shimmer). Fix: slow, steady moves within the rule-13 limits.
4. **Rule 14 test.** Add a 1-frame-per-second side-by-side check over the first 25 s, plus one sound-off visual gag per sentence.
5. **Three beats per gesture.** Our pose changes are instant switches (idle(p, "cheer") one frame, "shrug" the next). Fix: blend into each pose with a small counter-move first and a settle after (puppet.js has blend).
6. **The world reacts.** Add one physical reaction per big event (things fly, fall, splash).
7. **Set sheet first.** One page per set: parts, materials, lights, >= 15 moving things; approve, then build.
8. **Near-white check.** A per-frame test: > 35 % near-white pixels fails (our eclipse and Saros shots were overexposed before a fix).
9. **Music level.** Their music sits about 30 LU under the voice; ours sits much closer (our estimate: about 15-20 LU under). Try lower music.
10. **Face shading on turns, characters seated in seats**: add to our checklist now, before we hit the same two mistakes.
11. **Builder + reviewer.** One agent builds a block, a second reviews it against the measured numbers (fits our existing one-reviewer step).
12. **Four owner stops.** Idea, script + voice, a set still, the video: matches how the owner already works with us.

## Possible next step
Their skill is free (MIT). If the owner can paste the link from the TikTok description, we can read its checkers and character system and take what fits.
