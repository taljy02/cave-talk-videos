# Balloon cat (10 s, 1080x1920, loops)

A deadpan ginger cat inflates in four squeaks, floats, farts around the kitchen, hits the lens, slides down the glass, lands and stares.

- **Title (Shorts):** He Does This Every Morning
- **TikTok/Instagram caption:** he does this every morning 🎈 #cat #catsoftiktok #funnycats
- **Pinned comment:** Which part got you: the takeoff or the window?
- **AI label:** switch on "altered or synthetic content" (YouTube) and "AI-generated" (TikTok). The cat looks real and isn't.

## How it was made
- Pictures: Z-Image-Turbo (Apache 2.0) on this machine. No real animal and nobody's footage. Cut-outs: BiRefNet (MIT). Clean-up: LaMa (listed as Apache 2.0). Sharpening: Real-ESRGAN.
- Movement: our own Python warps (`inflate.py`, `shot.py`). Music and effects: made from scratch in `audio.py`.
- To rebuild: put `assets/` in `g/`, sharpen `cat_1.png` to `cat_1_x2.png`, enlarge `plate_1.png` to `plate_x2.png`, run `audio.py`, set the level to -14 LUFS, then `shot.py out.mp4 --full`.

## Reference
TikTok YGW9DR6pX (6.8 million views, 855,500 shares when checked): one cat, one face, a phone-like ringing sound, one push into the face. Borrowed only the principle of one face and one joke.
The Instagram reel could not be opened (too many requests), so it was not used.
