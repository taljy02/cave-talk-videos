# Why You Can't Out-Smart a Mosquito: production package (v2)

This is a 9:16 Short of about 48 s. Version 2 follows the owner's breakdown (`breakdown_owner.md`) for the story, hero, room, sound effects and badges. What is new in this file:
- shot times worked out from the real voiceover length
- the three long shots split in two (shots 7, 8 and 11)
- one copy-ready AI prompt per shot

The script is used word for word.

## What changed from the owner's breakdown, and why

1. **Timing drift.** At 4.0 words a second, the first five sentences (113 spoken words) take about 28 s, but the breakdown ends Beat 4 at 0:25.
   - From Shot 8 on, the planned cuts run up to 2.7 s ahead of the words they belong to.
   - Example: the 19-word "dead air" line needs 4.7 s and was given 3 s.
   - The times below come from the word count. After recording, snap them to the real word timings (`words.json`, same as the squirrel Short).
2. **Long shots split.** Three shots would have held for more than 3.2 s, which breaks the "cut every ~2 s" rule. Each is now split into a and b:
   - 7 (fan): 7a tumble / 7b smug
   - 8 (dead air): 8a dive / 8b smirk
   - 11 (600 Hz): 11a slow-motion wings / 11b pillow hits the lamp
   - That makes 23 shots. The original numbering is kept, so the two files line up.
3. **One beat per AI clip.** Several shots in the breakdown pack in two or three actions. Example: Shot 1 slams the switch, then drops the head, then shuts the eyes. An AI clip of 2–3 s usually manages only one, so each prompt keeps the main action, and the expression goes in as a state rather than a second action.
4. **Hero lines vs zero dead air.** At 4 words a second there are no gaps to put the hero's lines in, and talking over the narrator muddies both voices. Two options:
   - **A (recommended):** keep three lines and add their length to the clock, which comes to about 49.5 s, still inside 45–50.
     - "Stay out." (0.5 s) after "breeze."
     - "OW—!" (0.4 s) after "skin tones."
     - "Seriously?" (0.6 s) after "back in."
     - Each one pushes the later shots back by its own length.
   - **B:** play every hero line whispered at -12 dB under the narrator.
     - Fine for grunts ("HNGH!") and effects.
     - Lines with words in them get lost.
   - The hero lines need a second voice, separate from the narrator.
5. **Small continuity fixes:**
   - **Shot 17:** the camera whip-pans to the neck, but the bump is on the wrist. Changed to the wrist.
   - **Shots 18–20:** in Shot 19 the hero is at the window, and in Shot 20 he is in bed. This now reads as a time skip: Shot 19 ends with him trudging back to bed, so Shot 20's bed shot follows on.
   - **Bedside lamp:** knocked sideways in Shot 11, then used for the warm light in Beats 5–6. It stays tipped but still lit, which also explains the odd, moody angle of the light.
   - **Badges:** added in the edit, not in the prompts, because AI video garbles text. Every prompt keeps the upper third clear.

## Continuity bible (repeated in every prompt)

- **Style:** stylized 3D cartoon comedy, snappy squash-and-stretch, heavy physical weight, crisp contact shadows.
- **Hero:** a simple expressive stickman cartoon character with:
  - a round 3D head, big expressive eyes and thick eyebrows
  - a messy bedhead hair tuft
  - thin limbs
  - a plain navy sleep tee and gray pajama shorts, swapped to bright red long-sleeve pajamas from Shot 12 on
- **Mosquito:** slightly oversized cartoon mosquito with:
  - a long needle proboscis
  - translucent, blurred wings
  - thin striped legs
  - smug, tiny, half-lidded eyes, switching to manic focus when she attacks
- **Bedroom:** minimalist, with:
  - a wooden bed frame and a crumpled white duvet against the left wall
  - a nightstand on the right holding a lamp and a phone
  - a tall oscillating pedestal fan in the corner
  - a window with thin curtains behind the bed
  - a wall switch beside the door
  - a wooden floor

### Lighting

| Lighting | Shots | Look |
|---|---|---|
| BLUE | 1–5 | Cool dim moonlight with window-frame shadows. Faint warm glow at the sheet seam in shots 4–5. |
| RIM | 6–8b | Cool moonlight plus sharp, high-contrast rim light from the hallway crack. |
| WHITE | 9–11b | Instant harsh, blinding ceiling light. |
| AMBER | 12–17 | Warm orange-and-amber that deepens to flickering candlelight. |
| PHONE | 18–20 | Dark night blue, with stark blue phone glow in shot 20. |

## 1. Shot list (timed from the voiceover, about 4.0 words a second)

| # | Time | VO line | Camera | Primary action | Ambient | Light | Badge | SFX / hero line |
|---|---|---|---|---|---|---|---|---|
| 1 | 0:00.0–0:01.8 | You turn off the lights to sleep, | Low-angle push-in from the foot of the bed to the nightstand | Hero slams the lamp switch down with a thud; relieved smile, eyes shut | Curtains billow | BLUE | | Click; whispered "Finally…" (under the VO) |
| 2 | 0:01.8–0:04.0 | and a mosquito immediately buzzes right past your ear. | Whip-pan right into an extreme close-up on the ear | Mosquito rockets past the ear in a figure-eight; hero's eyes snap open | Dust motes scatter in the moonbeam | BLUE | | bzzz-ZING, panned left to right |
| 3 | 0:04.0–0:06.0 | So you pull the sheet over your head, | Fast upward tilt | Hero coils and whips the duvet over himself like a parachute; smug grin as it closes | Pillow bounces | BLUE | | Fabric FWIP |
| 4 | 0:06.0–0:08.0 | but she tracks the warm carbon dioxide plume | Tight side-tracking shot as she drifts down from the ceiling | Breath wisps curl from under the sheet; her antennae twitch like radar | Vapor wisps undulate | BLUE | CO2 TRACKER | Radar ping |
| 5 | 0:08.0–0:10.4 | leaking from your breath from up to fifty feet away. | Fast pull-out revealing the whole room, then snap back toward the mattress | She zips down the vapor trail like a heat-seeking missile to the sheet gap | Moonlight shifts on the floor | BLUE | | Jet whine, then a tap on fabric |
| 6 | 0:10.4–0:12.4 | You crank the bedroom fan to full blast, | Low-angle tracking pan across the floor to the pedestal fan | Hero slaps the fan dial to HIGH, brows furrowed | Curtain whips sideways | RIM | 10 MPH WIND | CLACK-CLACK, fan roar |
| 7a | 0:12.4–0:14.2 | because mosquitoes are weak flyers | Handheld macro tracking her | She hits the wind wall and tumbles backward, legs flailing | Lint streaks past | RIM | | Tiny panicked whine |
| 7b | 0:14.2–0:15.8 | and can't beat a ten-mile-an-hour breeze. | Fast orbit around the hero, hair blown straight back | Hero crosses his arms smugly in the gale | Duvet ripples like a flag | RIM | | (Option A: "Stay out." after "breeze.") |
| 8a | 0:15.8–0:18.0 | However, she drops down into the dead-air pocket right beside your mattress, | Smooth crane down past the mattress edge | She tucks her wings and dives under the wind current, then brakes to a hover | Duvet edge flaps above | RIM | DEAD AIR | Wind roar muffles to silence |
| 8b | 0:18.0–0:20.5 | where the wind splits around the bed. | Low slow dolly along the bed frame at floor level | She hovers calmly beside the frame and smirks as wind streaks rush overhead | Calm dust drifts in the pocket | RIM | | Muffled, eerie quiet |
| 9 | 0:20.5–0:21.7 | You flip the lights on | Whip-tilt from the wall switch to the hero's face | Hero palms the wall switch up; white glare; he squints and spots her | Glare bounces off the wall | WHITE | | Switch SNAP; growled "Got you." under the VO |
| 10 | 0:21.7–0:23.5 | and swing a pillow to swat her, | Dynamic low-angle tracking on the pillow arc | Baseball-bat wind-up, then a full swing (stretch smear) | Feathers puff from the seam | WHITE | | WHOOSH; "HNGH!" |
| 11a | 0:23.5–0:26.0 | yet she beats her wings six hundred times a second | Extreme close-up, slow-motion push-in | Her wings blur into halos as she floats an inch above the pillow | One feather drifts | WHITE | 600 HZ WINGS | THRRRR hum |
| 11b | 0:26.0–0:27.7 | and dodges before your arms finish moving. | Snap back to real speed, wide pull-out | The pillow slams the nightstand and knocks the lamp sideways; hero frozen in disbelief | Lamp sways | WHITE | | WHACK-clatter |
| 12 | 0:27.7–0:30.4 | So you slap on bright red pajamas thinking it hides your skin, | Snappy tilt up from feet to face, crash-zoom on the chest | Hero whips the red pajamas on, pops the collar, gives a thumbs-up | Light warms at the edges | AMBER | | Cloth SNAP; whispered "Invisible." |
| 13 | 0:30.4–0:32.6 | only to learn mosquitoes actually lock onto red and orange | Rapid mosquito-POV push-in | Red pajamas glow like a neon beacon in the darkened room; her eyes light up like bullseyes | Heat pulses off the fabric | AMBER | RED TARGET | Lock-on BEEP-BEEP |
| 14 | 0:32.6–0:34.1 | wavelengths against skin tones. | Whip-cut tight to the forearm and face | She lands on the red cuff; hero slaps his own arm and winces | Dust puff off the sleeve | AMBER | | Palm SLAP (Option A: "OW—!" after "tones.") |
| 15 | 0:34.1–0:37.3 | You finally grab a heavy citronella candle and flood the room with smoke— | Low-angle push-in to the nightstand | Hero strikes a match and lights the chunky candle; thick smoke rises like a shield | Smoke ribbons drift | AMBER | | Match SCRATCH-WHOOSH; whispered "Stay back." |
| 16 | 0:37.3–0:40.3 | and still get bitten, because the flame's extra heat and CO₂ | Macro spiral up from the flame into the heat waves | She dives happily through the smoke toward the shimmering warmth | Flame throws giant moving shadows | AMBER | HEAT TRAP | Crackling wick, triumphant zzz |
| 17 | 0:40.3–0:41.7 | just draw her straight back in. | Whip-pan onto the wrist, then tilt to the face | A red bump swells on his wrist; his shoulders slump in defeat | Smoke drifts between camera and hero | AMBER | | Ting (Option A: "Seriously?" after "in.") |
| 18 | 0:41.7–0:44.7 | So you give up, open the window, and let her out… | Wide tracking from behind | Hero trudges over, shoves the window up (CREAK-THUD) and waves her out like a tired waiter | Night wind lifts the curtains | PHONE (night blue) | | Weak "Go. Be free." under the VO |
| 19 | 0:44.7–0:46.0 | right before three more fly in | Fast pull-back rack-focus from his shoulder to the window | Three mosquitoes fly in formation like fighter jets, over his head toward the bed | Curtains flare inward | PHONE (night blue) | | Three rising BZZZ chords |
| 20 | 0:46.0–0:48.0 | toward the glowing phone screen in your hand. | Slow deadpan push-in on his face | In bed, scrolling: three mosquitoes descend in front of the screen; he freezes and stares into the lens; hard cut to black | Blue screen flicker | PHONE | | Notification DING, triple bzzz |

The voiceover ends at about 47.2 s, and Shot 20 holds 0.8 s on the stare.

## 2. Copy-ready AI video prompts (9:16, one beat each)

**Shot 1**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy with snappy squash-and-stretch. Minimalist bedroom at night in cool dim moonlight blue with crisp window-frame shadows across a wooden bed with a crumpled white duvet; nightstand with a lamp and phone on the right. Camera: low-angle push-in from the foot of the bed toward the nightstand. Action: a simple stickman cartoon character with a round 3D head, messy bedhead tuft, navy sleep tee and gray pajama shorts slams the lamp switch down with a heavy thud, relieved smile, eyes shut. Ambient: thin curtains gently billow. Upper third kept clear. No text.

**Shot 2**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy. Dark bedroom in cool moonlight blue. Camera: rapid whip-pan right into an extreme close-up of a stickman cartoon character's ear and face on a white pillow, round 3D head, messy hair tuft. Action: a slightly oversized cartoon mosquito with a long needle proboscis, blurred wings and smug half-lidded eyes rockets past his ear in a sharp figure-eight, and his eyes snap wide open in dread. Ambient: dust motes scatter in the moonbeam. Upper third kept clear. No text.

**Shot 3**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy, strong anticipation. Bedroom in cool moonlight blue, wooden bed with a crumpled white duvet against the left wall. Camera: fast upward tilt. Action: a stickman cartoon character in a navy sleep tee coils, then whips the white duvet over his whole body like a parachute, a smug safe grin visible just before it closes over him. Ambient: the pillow bounces from the yank. Upper third kept clear. No text.

**Shot 4**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy. Dark bedroom in moonlight blue, a figure hidden under a white duvet with a faint warm glow along the sheet seam. Camera: tight side-tracking shot following the subject down from the ceiling. Action: a cartoon mosquito with a needle proboscis and blurred wings drifts down as translucent breath wisps curl out from under the sheet; her antennae twitch like radar dishes as she locks onto the trail. Ambient: vapor wisps undulate softly. Upper third kept clear. No text.

**Shot 5**
> Vertical 9:16, 2.4 seconds. Stylized 3D cartoon comedy. Long dark minimalist bedroom in moonlight blue: wooden bed with a white duvet, window with thin curtains behind it, pedestal fan in the corner. Camera: fast pull-out revealing the whole room, then snapping back toward the mattress. Action: a cartoon mosquito zips down a glowing translucent breath trail like a heat-seeking missile toward a tiny gap at the edge of the duvet. Ambient: moonlight shifts across the wooden floor. Upper third kept clear. No text.

**Shot 6**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy, snappy anticipation. Dark bedroom, cool moonlight plus sharp high-contrast rim light from a hallway door crack. Camera: low-angle tracking pan across the wooden floor to a tall pedestal fan. Action: a stickman cartoon character in a navy sleep tee and gray pajama shorts slaps the fan's dial straight to HIGH with furrowed brows, and the blades roar to full speed. Ambient: the window curtain whips violently sideways. Upper third kept clear. No text.

**Shot 7a**
> Vertical 9:16, 1.8 seconds. Stylized 3D cartoon comedy, slapstick. Dark bedroom with moonlight and hallway rim light, strong wind from a pedestal fan. Camera: handheld macro tracking. Action: a cartoon mosquito with blurred wings and a needle proboscis hits an invisible wall of wind and tumbles backward in panic, thin legs flailing. Ambient: lint streaks past in the wind. Upper third kept clear. No text.

**Shot 7b**
> Vertical 9:16, 1.6 seconds. Stylized 3D cartoon comedy. Dark bedroom with moonlight and sharp hallway rim light, gale from a pedestal fan. Camera: fast orbit around the subject. Action: a stickman cartoon character with a round 3D head in a navy sleep tee stands in the airflow, hair tuft blown straight back, and crosses his arms smugly. Ambient: the white duvet ripples like a flag. Upper third kept clear. No text.

**Shot 8a**
> Vertical 9:16, 2.2 seconds. Stylized 3D cartoon comedy, squash-and-stretch. Bedroom with moonlight and rim light, the edge of a wooden bed frame with a white duvet, strong fan wind. Camera: smooth crane down past the mattress edge into the calm floor gap. Action: a cartoon mosquito tucks her wings and dives cleanly under the wind current, stretching long, then brakes into a steady hover, squashing slightly. Ambient: the duvet edge flaps above. Upper third kept clear. No text.

**Shot 8b**
> Vertical 9:16, 2.5 seconds. Stylized 3D cartoon comedy. Floor level beside a wooden bed frame in a dark bedroom, moonlight and rim light, wind streaks rushing harmlessly overhead. Camera: low slow dolly along the bed frame. Action: a cartoon mosquito with smug half-lidded eyes hovers calmly in a still air pocket and gives a tiny smirk. Ambient: calm dust drifts slowly in the pocket. Upper third kept clear. No text.

**Shot 9**
> Vertical 9:16, 1.5 seconds. Stylized 3D cartoon comedy. Bedroom wall with a light switch beside a door. Camera: quick whip-tilt from the switch to the face. Action: a stickman cartoon character in a navy sleep tee palms the switch up, harsh blinding white ceiling light floods the room with zero shadows, and he squints violently while spotting something on the wall. Ambient: glare bounces off the wall. Upper third kept clear. No text.

**Shot 10**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy, big squash-and-stretch and smear frame. Bedroom in harsh blinding white light. Camera: dynamic low-angle tracking on the swing. Action: a stickman cartoon character with wide furious eyes winds a white pillow over his shoulder like a baseball bat and swings it hard across the room. Ambient: feathers puff from the pillow seam. Upper third kept clear. No text.

**Shot 11a**
> Vertical 9:16, 2.5 seconds. Stylized 3D cartoon comedy, ultra slow motion. Bedroom in harsh white light. Camera: extreme close-up slow push-in. Action: a cartoon mosquito's wings blur into crisp rapid halos as she floats effortlessly an inch above a white pillow rushing beneath her. Ambient: a single feather drifts. Upper third kept clear. No text.

**Shot 11b**
> Vertical 9:16, 1.7 seconds. Stylized 3D cartoon comedy, impact frame. Bedroom in harsh white light, nightstand with a lamp and phone. Camera: wide pull-out at real speed. Action: a white pillow slams into the nightstand and knocks the lamp sideways, while a stickman cartoon character in a navy tee freezes in stunned disbelief. Ambient: the lamp sways. Upper third kept clear. No text.

**Shot 12**
> Vertical 9:16, 2.7 seconds. Stylized 3D cartoon comedy, squash-and-stretch. Bedroom with light shifting to warm orange-and-amber from a tipped bedside lamp. Camera: snappy tilt up from feet to face, ending in a quick crash-zoom on the chest. Action: a stickman cartoon character with a round 3D head whips on bright red long-sleeve pajamas, pops the collar and gives a relieved thumbs-up. Ambient: the light warms at the edges. Upper third kept clear. No text.

**Shot 13**
> Vertical 9:16, 2.2 seconds. Stylized 3D cartoon comedy. Mosquito's-eye POV of a dim bedroom where only a stickman figure's bright red pajamas glow intensely like a neon beacon. Camera: rapid push-in toward the red figure. Action: in the foreground, a cartoon mosquito's eyes light up wide like bullseyes as she hovers excitedly. Ambient: heat pulses off the red fabric. Upper third kept clear. No text.

**Shot 14**
> Vertical 9:16, 1.5 seconds. Stylized 3D cartoon comedy, slapstick impact. Warm amber bedroom light. Camera: whip-cut tight on a forearm in a bright red pajama sleeve and a shocked round face. Action: a cartoon mosquito darts onto the red cuff, and the stickman character slaps his own arm hard and winces. Ambient: a tiny dust puff bursts off the sleeve. Upper third kept clear. No text.

**Shot 15**
> Vertical 9:16, 3 seconds. Stylized 3D cartoon comedy. Bedroom in deep flickering orange candle glow with heavy dancing shadows, chunky citronella candle on the nightstand beside a tipped lamp and a phone. Camera: low-angle push-in. Action: a stickman cartoon character in bright red pajamas, grim and exhausted, strikes a match and lights the wick, and thick gray-white smoke curls upward. Ambient: smoke ribbons drift across the frame. Upper third kept clear. No text.

**Shot 16**
> Vertical 9:16, 3 seconds. Stylized 3D cartoon comedy. Close on a flickering citronella candle flame in a smoky room, orange glow, giant moving shadows. Camera: macro tracking shot spiraling up from the flame into rising heat waves. Action: a cartoon mosquito with manic focused eyes dives happily through the smoke straight into the shimmering warmth. Ambient: the flame dances wildly. Upper third kept clear. No text.

**Shot 17**
> Vertical 9:16, 1.5 seconds. Stylized 3D cartoon comedy, deadpan. Smoky bedroom in flickering orange candle glow. Camera: whip-pan onto a wrist in a bright red pajama sleeve, then a tilt up to the face. Action: a fresh red bump swells on the wrist, and the stickman character's eyes drift down to it as his shoulders slump in total defeat. Ambient: smoke drifts between the camera and the hero. Upper third kept clear. No text.

**Shot 18**
> Vertical 9:16, 3 seconds. Stylized 3D cartoon comedy. Dark bedroom back in cool night blue, window with thin curtains behind the bed. Camera: smooth wide tracking shot from behind. Action: an exhausted stickman cartoon character in bright red pajamas shoves the window frame up with a heavy jolt and waves a cartoon mosquito out into the night like a tired waiter. Ambient: night wind lifts the curtains. Upper third kept clear. No text.

**Shot 19**
> Vertical 9:16, 1.5 seconds. Stylized 3D cartoon comedy. Dark bedroom in night blue, open window with thin curtains. Camera: fast pull-back with a rack-focus from the hero's shoulder to the window. Action: three cartoon mosquitoes fly in tight formation through the open window like tiny fighter jets, over the unaware stickman character's head toward the bed. Ambient: the curtains flare sharply inward. Upper third kept clear. No text.

**Shot 20**
> Vertical 9:16, 2 seconds. Stylized 3D cartoon comedy, deadpan. Pitch-black bedroom; a stickman cartoon character in bright red pajamas lies in bed, his round face lit stark bright blue by a phone in his hand. Camera: slow push-in on his face. Action: three cartoon mosquitoes descend and hover right in front of the glowing screen, and he freezes and stares straight into the lens. Ambient: faint blue screen flicker. Upper third kept clear. No text.

## 3. Voiceover direction

- **Tone** (the owner's): deep, dryly amused, matter-of-fact storyteller.
- **Pace:** about 4.0 words a second, with breaths only at sentence ends (0.1–0.2 s).
- **Downward hits:**
  - fifty feet
  - ten-mile-an-hour
  - six hundred times
  - red and orange
  - three more
- **Extra stress:**
  - immediately
  - full blast
  - dead-air
  - still get bitten
  - straight back in
- **Turns:** a 0.15 s micro-pause before "However", "yet", "only to learn" and "and still get bitten".
- **Ending:**
  - "…and let her out…" slower and relieved.
  - Then flat and quick to "hand", and stop dead.
  - Effects only after that (DING, buzz chorus), then a hard cut to black. No music swell.
- **Reading:**
  - "ten-mile-an-hour" as one quick unit.
  - "C-O-two".
  - "six hundred".
- **Our setup:** ElevenLabs Will on the turbo model, the same settings as the squirrel Short, one take per sentence.
  - The hero lines need a second voice (a lighter, tired voice) so they don't sound like the narrator.
  - ElevenLabs is on the free plan, so it can't be used in a monetized upload until the plan is upgraded.

## Fact check (script left unchanged)

- **CO₂ at range:** sound. Mosquitoes detect it at tens of metres, so 50 feet is conservative.
- **Weak flyers vs a fan:** sound. They cruise at about 1–1.5 mph, and fans cut bites.
- **About 600 wingbeats a second:** sound (roughly 500–800 Hz in common biters).
- **Red and orange:** sound. A 2022 study found Aedes aegypti are drawn to red and orange after smelling CO₂.
- **Candle heat and CO₂:** plausible. A flame gives off both, and citronella candles test only weakly.
- **Phone screen:** weakest claim. Light is a minor pull for host-seeking mosquitoes. Fine as the comic button.
