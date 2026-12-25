# RickClips vs The Cave Talk (2026-12-25)

Labels: *verified* = read from YouTube, vidIQ or our own files; *measured* = our script on the video files; *inferred* = our reading.

## Our channel (verified)
- 16 subscribers, 31,596 total views, 34 videos. Most Shorts stop between about 1,100 and 2,000 views.
- Santa Short: 1,367 views, 10 likes after about 30 hours. "What if you got stuck in your phone?": 741 views in about 2 hours.
- 17-25 Dec, views / engaged / average watched: squirrel 1,503 / 793 / 64.5%; mosquito 1,229 / 632 / 56.2%; ancient machine 1,170 / 730 / 58.8%.

## RickClips, 50 latest Shorts (verified)
- July-August, 6-18 s gag skits: median about 254,000. From 7 October, 40-67 s true-mechanism stories: median about 9-10 million. Best: 37.7 million.
- 1-15 November median 12.2 million; since 17 November median 1.4 million. The format is cooling even for them.
- Titles are short, make you curious, and use no hashtags or emojis.

## Script (measured from 5 transcripts)
- 3.3-3.8 words a second, talking from the first frame. Ours: Santa 1.7, Slipper 2.1.
- Shape: one strange fact, then each side character makes it worse, then "so how does this happen?" with the real reason, then an ending that calls back to the start.

## Picture (measured with picture_measure.py)
| | detail % | colours | camera moving | camera speed | average shot |
|---|---|---|---|---|---|
| RickClips, 5 videos | 10-16 | 89-131 | 87-96% | 1.8-4.1 | 1.5-4.0 s |
| Our squirrel (best "stayed", 60.8%) | 15.5 | 109 | 90% | 3.9 | 1.5 s |
| Our mosquito | 6.5 | 48 | 94% | 1.5 | 2.6 s |
| Our Santa | 8.0 | 85 | 80% | 0.9 | 2.0 s |
| Our Slipper | 8.5 | 68 | 75% | 0.7 | 1.9 s |

Brightness, contrast and cutting speed are already similar. By eye: they use several places per video, 3-6 characters, strong
depth (rails, canyon, deck running away from camera) and warm against cool colour. We use one bedroom, one face in the middle, flat walls.

## Do small channels get views with fact stories? (verified views, small search sample)
Shorts 1-45 days old, five searches each, YouTube search results (not a random sample; channel sizes unknown):
| | Shorts | median views | over 10,000 |
|---|---|---|---|
| Fact stories (traffic jam, knocker-up, laughter epidemic, rat bounty, queues) | 86 | 262 | 2% |
| Character cartoons (mosquito, caveman, stickman, 3D, squirrel) | 72 | 1,400 | 33% |

*Inferred:* copying the RickClips topic type is the crowded road. Take their camera, density and pace; keep our own characters and
everyday trouble, with one true reason inside. Channel size may explain part of the gap, so treat this as a direction to test.

## Targets for the next Short
1. 3.0+ words a second, no silent gap longer than 0.6 s.
2. At least 3 places and 4 characters.
3. Detail 12%+, colours 100+, camera moving 90%+ of the time at speed 2.5+ (run picture_measure.py on the preview before rendering).
4. One true, sourced reason that changes how you see the story.
5. Title without hashtags, so we can compare it with earlier ones.
