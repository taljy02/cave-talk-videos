# Zizi Tries Dry January: script package (v1, 2026-12-23)

Status: **draft, written on the owner's request.**
- Beat sheet passes `beatcheck.py` with 0 errors and 0 warnings.
- It has **not** been through the 11-agent board or the 85/100 gate yet.

Beat sheet: `zizi-dry-january.beats.json`. Running time 33 s.

## 1. What's trending (searched 2026-12-23)
**YouTube trend scan** (`trends.md`; views verified, velocity estimated):
- *relatable animation* is the top Emerging topic. Its fastest video is a Christmas annoyance animation, dPca6xhkR10, at about 3M/day.
- *stickman animation funny*: median 41M.
- *doomscrolling* and *adulting* are Growing.

**Web** (trend blogs, approximate):
- Holiday dance and lip-sync audios: Jingle Bell Rock Brazil, "He Wanna Pay Full Price", the Doomsday "not really" reaction.
- Year-end recaps.
- YPulse: Gen Z's "Dear Santa, I'm a size 3" wish lists and "feeling the mog".

**Next seasonal wave, our target:** New Year's resolutions and Dry January. Resolution animations are already being posted daily:
- vfnF9NrhGSk, eLNdTydSY8Q, ItzJNns9Umw: about 1.3k each, under 2 days old (verified).
- Dry January skits have steady small demand: 96zWuCCC648 5.4k, 9OW7Qv5bn60 3.8k in 2 days (verified).

**No title found for a mosquito doing Dry January** (search "mosquito dry january", titles only). That is the angle.

**Why this video:**
- The owner reports the comedy-character Shorts, Zizi the mosquito included, get the most support.
- The mosquito build from 2026-12-19 already exists, so this is cheap to make.
- A returning character gives viewers a reason to subscribe. Our Monday numbers show views rising (+52% week on week) but few subscribers.

**Post on Thu 1 Jan 2027**, when Dry January starts. That leaves about 8 days to make it.

Sources:
- [New Engen TikTok trends](https://newengen.com/insights/tiktok-trends/)
- [Virlo December 2026](https://virlo.ai/trends/2026-12)
- [anijam Shorts trends](https://www.anijam.ai/blog/youtube-shorts-trends/)
- [YPulse viral list](https://www.ypulse.com/article/2026/12/11/dear-santa-im-a-size-3-trends-on-the-viral-list/)

## 2. Concept
A mosquito gives up blood for Dry January. It suffers, then finds a fellow sufferer: the guy whose blood it wants. At midnight on February 1 they both break at the same second. The guy chugs wine, the mosquito bites him, and its first sip in a month is mostly wine. It flies home drunk, crashes into its own counter and resets it to DAY 1/31, which loops back to frame 0.

- **One-line payoff:** "They both broke the same second, and his first sip was wine."
- **Relatable truth (20s):** giving something up is easier together, and so is giving up on giving it up.
- **Conversation moment** (caption, not in the video): "What are you quitting in January? Be honest 👇"

## 3. Hook stress test (3 openings)
| Opening | Sound off? | Big and on screen 1 s or more? | Understood in 1.5 s or less? | Opens a question? | Do 3–6 s keep it open? | Depends on a tiny detail? |
|---|---|---|---|---|---|---|
| **A. A sweating mosquito hugs a NO BLOOD 31 DAYS sign by a huge bare arm, captioned MOSQUITO TRIES DRY JANUARY (chosen)** | yes, the sign plus caption | yes (45% / 25%) | yes | "can a mosquito last a month?" | yes: DAY 1 tomato juice, then DAY 4 shaking over the arm | no |
| B. Cold open on the drunk mosquito crashing, then "how did we get here" | partly | yes | no: a drunk mosquito needs context | yes | yes | no, but it spends the payoff |
| C. The narrator's claim "Mosquitoes can't do Dry January" over a black screen | no | no | no | weak | n/a | n/a |

A wins: it is a visual contradiction (a bloodsucker refusing blood), the stakes are in frame, and the payoff is kept for the end.

## 4. Reloop map (new rule in craft.md)
- **Progress counter:** DAY 1/31, 4, 9, 15, 22, 28, 31, then back to 1. It is on screen the whole time and always says how far is left.
- **8.4 s, escalation:** "That wasn't even the hard part." This sits where "he resisted once" could feel finished.
- **19.6 s, missing piece:** "But he forgot one thing." This sits where "they made it to day 31" could feel finished.
- **Ending:** no outro. The counter flips to DAY 1/31 and the video loops back to frame 0.

## 5. Script (narrator: hype, the locked mosquito-Short delivery)
| Time | Picture | Narrator | On screen |
|---|---|---|---|
| 0.0–2.4 | Sweating mosquito hugs the NO BLOOD sign; huge sleeping arm behind | This mosquito quit blood. For a month. | MOSQUITO TRIES DRY JANUARY |
| 2.4–5.2 | Sips tomato juice through a tiny straw, thumbs up | Day one. Tomato juice. Same colour. Nailed it. | DAY 1/31 |
| 5.2–8.4 | Night: hovers over the arm, shaking, drool; slaps his own face, zips off | Day four. The arm is right there. | DAY 4/31 |
| 8.4–10.8 | Smash cut to his eye, pupil shaking | That wasn't even the hard part. | DAY 9/31 |
| 10.8–14.0 | New Year party; through his POV every bare arm becomes a juice box | Day nine. Party. Every arm's a juice box. | |
| 14.0–17.0 | Lands on the hero's water glass; the hero wears DRY JAN; a look; tiny clink | Then he finds a fellow sufferer. | |
| 17.0–19.6 | Side-by-side montage: planks, water, staring at the clock | Day fifteen. Twenty-two. Brothers in pain. | DAY 28/31 |
| 19.6–22.0 | Clock 11:59 PM JAN 31; both stare, twitching | But he forgot one thing. | DAY 31/31 |
| 22.0–25.0 | 12:00 FEB 1; split screen: hero chugs wine, mosquito bites, same instant | Midnight. They both break. Same second. | FEB 1 |
| 25.0–27.4 | Belly glows red, eyes spin, hiccup bubble | First sip. Mostly wine. | HIC |
| 27.4–31.0 | Drunk loop flight, crashes into the counter, which flips 31/31 to 1/31 | So, day one. Again. | DAY 1/31 |
| 31.0–33.0 | Hero toasts with wine, mosquito toasts with his straw; loop | (silence) | |

## 6. Production (kit reuse, ponytail)
- **Reuse from `research/2026-12-19/mosquito/hf/`:**
  - `mosquito.js` (design D, cardreal)
  - `stick.js` hero (sleep, plank and drink poses through `over`)
  - the bedroom set, the `moves.js` library (hover, dive, land, wobble), the impact FX (`hit`, `hstop`, `starAt`) and the red-flash overlay
- **New:**
  - a party set: dark room, string lights and 4 billboard guests with bare arms
  - props: NO BLOOD sign, juice glass and straw, wall counter card, clock, wine glass
  - a juice-box swap on the guests' arms (one texture)
  - drunk flight: a wobbly path plus a hiccup puff from `puffFx`
- **Camera:** wide enough that the actions read (the owner's earlier note was too much closeness). Lock off for close shots and let cuts carry the motion.
- **Effort:** about 4–5 h of build and 3–4 h of render at the 2026-12-19 rate (estimate). The three tiers:
  - **Simplified:** drop the party, keep the bedroom and the clock. About 3 h.
  - **Optimised:** the script as written.
  - **Premium:** a guest crowd with real dance moves.

## 7. Sound
- earshot: wing buzz, slurp, slap, record scratch, glass clink, bell dong, gulp, bite pop, hiccup, thud, sign clack.
- Party music: CC0 only (Openverse), muffled under the narrator.
- Mix and QC with `sound.py`, `real-sound/mix.py` and `qa.py`, as in 2026-12-19. Loudness -14 LUFS.

## 8. Voice
- **The hype delivery is locked:** fast, enthusiastic, punchy.
- **For the published file, use VoxCPM2** (Voice Studio app, Apache-2.0). ElevenLabs Will is free-plan only, which means no commercial licence. Use it for previews unless the owner upgrades.
- No real-person voice imitation.

## 9. Packaging
**Titles (pick one):**
1. `Mosquito Tries Dry January 🦟 #shorts`, the search phrase first. **Recommended.**
2. `Dry January but you're a mosquito 🦟 #shorts`
3. `When Dry January ends at midnight 🍷 #shorts`

**Cover:** the frame 0 still: the sweating mosquito with the NO BLOOD sign, with "DRY JANUARY?" in gold.

**Tags:** dry january, dry january funny, mosquito, mosquito funny, new year resolution, new years resolution fail, funny animation, stickman animation, relatable, shorts

**Description:**
> 31 days, no blood. Easy, right? 🦟🍷 What are you quitting in January? Be honest 👇 #dryjanuary #newyear #mosquito #animation 🪨

**Post:** Thu 1 Jan 2027. Use Metricool's best slot that week; check the time on the day. **The owner posts it.**

## 10. Facts and claims
None: it's comedy, with no statistics or health claims. "Mostly wine" is a joke line, not a claim. The competitor IDs above are logged in searches.jsonl and trends.json.

## 11. Not done yet
- The 11-agent review board and the `score.py` 85/100 gate.
- Storyboard stills.
- The concept was not judged blind.
