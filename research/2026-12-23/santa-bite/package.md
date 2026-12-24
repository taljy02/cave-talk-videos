# The Mosquito That Fired Rudolph: Christmas Short (2026-12-23)

The owner asked for a Short to post today or tomorrow, using the hook rule, the curiosity reloop rule and the earlier rules.

It's 26.2 s long, 9:16, 30 fps (v2, made to the owner's production notes; the script is unchanged from v1). The render was made in the kit and reuses the 2026-12-19 mosquito build: design D mosquito, the hero, the bedroom set, the move library and the impact effects. New for this Short: a Christmas tree with lights, a stocking, Santa (same puppet style), a nose that swells and glows, and a present.

## Rules applied
- **Hook (frame 0):** the guy in a Santa hat, eyes squeezed shut, with the mosquito big beside his head. The caption "SLEEP OR NO SANTA" raises the question without answering it. The SANTA ETA 10:00 counter starts at frame 0.
- **Curiosity reloops:**
  - The SANTA ETA counter counts down from 10:00 to 0:00 and is a progress reloop.
  - Escalation at 9.0 s: "And that wasn't even the worst part."
  - Missing piece at 15.2 s: "But she just spotted a bigger dinner."
  - No outro: the video ends on the payoff and loops.
- **Series continuity:** the mosquito is "she", as in the 2026-12-19 Short.
- **Owner's earlier note:** wide shots so every action reads (bed, tree, window and Santa in one frame).
- **Physics:** hit-stop, red flash, star and spring recoil on the bite.
- **Beat sheet:** `santa-bite.beats.json`. beatcheck.py passes with 0 errors and 0 warnings.

## Script (narrator: VoxCPM2)
| Time | Picture | Narrator | On screen |
|---|---|---|---|
| 0.0 | FRAME 0, cinematic close-up: the mosquito hovers huge in the foreground, he lies dead still in a Santa hat behind her, the tree twinkles | Santa only comes if you're asleep. | SLEEP OR NO SANTA · SANTA ETA 10:00 |
| 2.5 | She loops past his ear; his eyes snap open and follow her | But she has other plans. | SANTA ETA 7:00 |
| 4.8 | He grabs the blanket and yanks it over his head; it balloons, slaps down, and she is blown away; the lump trembles | He hides under the blanket. | SANTA ETA 4:00 |
| 6.8 | She rides his breath down the trail until she is nose to nose with the lump | She finds him anyway. | SANTA ETA 1:00 |
| 8.8 | He peeks out, she is on his nose; the camera whips to the window: it flies open, Santa pops up grinning and hops in | And that wasn't even the worst part. | SANTA ETA 0:00 |
| 11.8 | He stares, eyes huge, with her on his nose; Santa slowly turns his head toward him; he squeezes his eyes shut and fakes snoring | Santa's here. And he's still awake! | SANTA: HERE |
| 15.1 | Mosquito POV: whip from the guy to Santa, a red reticle locks on the nose, dive-zoom | But she just spotted a bigger dinner. | NEW TARGET |
| 17.8 | She lands on the tip; silence; she bites: freeze-frame, red flash; Santa's eyes cross looking down at his nose; then it swells and blazes red | Right on the nose! |  |
| 20.9 | Santa proudly points at the glowing nose, then struts to the window; she drifts off, full | Rudolph's out of a job. | RUDOLPH: FIRED |
| 23.3 | He sleeps for real, smiling; she lands on the bow of the present and falls asleep on it; held | Merry Christmas. | FROM: SANTA |

## Packaging (rewritten 2026-12-24 from live search results)
**Title:** `Can't Sleep on Christmas Eve? Blame This Mosquito 🦟🎅 #shorts`

Why: "I Can't Fall Asleep On Christmas Eve" (Y-j0lFEFjws) has 1.07M views in 14 days, and several new uploads use the same phrase. It is also exactly what the video shows. Rudolph is left to the thumbnail text.

**YouTube description:**
> Can't sleep on Christmas Eve? He has to fall asleep before Santa comes, but one mosquito has other plans. Then she spots Santa's nose... and Rudolph is out of a job. 🎅🦟
>
> A funny Christmas animation about Santa, Rudolph and the most annoying mosquito ever. 🪨
>
> #christmas #santa #funny

**TikTok / Instagram caption:**
> Can't sleep on Christmas Eve? Blame her 🦟🎅 Wait for Rudolph 😭 #christmas #christmaseve #santa #rudolph #animation

**Tags:** cant sleep on christmas eve, christmas eve, santa, santa claus, rudolph, mosquito, funny christmas animation, christmas shorts, santa animation, mosquito funny, stickman animation, christmas comedy

**Pinned comment:** Who else is still awake? What time is it where you are? 👇

## When to post (Metricool best times, Europe/London)
| Network | Best slot | Value |
|---|---|---|
| TikTok | Thu 24 Dec, 10:00 | 1,471 |
| TikTok | Thu 24 Dec, 18:00 | 1,378 |
| Instagram | Thu 24 Dec, 10:00 | 6,275 |
| Instagram | Thu 24 Dec, 12:00 | 5,730 |

**Recommendation:** post on **Thu 24 Dec (Christmas Eve) at about 10:00 UK**.
- If you want it out today, use 18:00 UK (TikTok value 1,386).
- The owner posts it.

## Competitor check
One search, "mosquito bites santa rudolph nose" (searches.jsonl), returned only Rudolph songs and explainers. No mosquito-plus-Santa title was found. That is titles only; no videos were watched.

## Thumbnail
`thumbnail.png` (1080x1920): RUDOLPH GOT FIRED!, made by `thumb.py` from the same Santa, mosquito, bedroom and tree.

## Sound
- 65 earshot effects (`sound.py`): layered buzzing, whooshes, blanket and window sounds, a brass hit when Santa appears, impact and sparkle on the bite.
- Music: "Jingle Bells" (J. Pierpont, 1857, public domain), synthesised by `mk_bed.py`. It is a sneaky minor-key pizzicato, then silent for about a second around the bite, then bright bells once the nose glows.
- Room tone: Freesound 427851 (CC0). Mixed to -14 LUFS.

## Voice
VoxCPM2 through Voice Studio (Apache-2.0). The v1 voice is our own synthetic voice; v2 reuses it with an acting note for each line (`vo/v2/gen.py`, picks in `vo/v2/pick.txt`). No ElevenLabs.

## Build order
`vo/join.py` > `place_vo.py` > `build.py` > `mk_bed.py` > `sound.py` + mixer > render `hf/` to `raw.mp4` > `mux.py`; `thumb.py` for the thumbnail.

## Review
The owner approved the script for production on 2026-12-23 and asked for no more review stages.
