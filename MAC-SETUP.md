# Rendering on the owner's Mac

For a Claude Code session running on the Mac itself. Explain each step in plain words; the owner isn't technical.

## Rules here
- Work only inside this folder. Don't read or change anything else on the Mac.
- Ask before installing anything. Never post, publish or log in for the owner.
- Paths like `/home/user/...`, `/opt/pw-browsers` and `/root/.ccr` in CLAUDE.md belong to the cloud container. Ignore them here.
- Skip the HyperFrames usage beacon (`HYPERFRAMES_NO_TELEMETRY=1`).

## Get the project (small copy; the full history is about 1.4 GB)
`git clone --depth 1 https://github.com/taljy02/cave-talk-videos.git .` in the empty `cave-talk` folder. Needs macOS command line tools.

## Needed
Node.js 22 or newer, ffmpeg and Python 3. Check with `node -v`, `ffmpeg -version`, `python3 --version`. HyperFrames may download its own Chrome once.

## Speed test: the slipper Short (699 frames, 1080x1920, silent picture)
```bash
cd research/2026-12-24/slipper/hf
time HYPERFRAMES_NO_TELEMETRY=1 npx --yes hyperframes@0.10.29 render -o ../raw_mac.mp4 -f 30 -q high --browser-gpu
```
- Cloud speed to beat: 11-14 frames a minute, so 50-65 minutes for this video.
- `raw_mac.mp4` is ignored by git. The sound is added later, so a silent file is correct.
- Compare it with `../slipper.mp4` at 1, 8, 15 and 22 seconds: faces, outlines, shadows and captions must look the same.
- Report: minutes taken, frames a minute, whether the log says the GPU was used, and any difference in the picture.

## Next
If the Mac is faster and the picture matches, the next video is `research/2026-12-25/camping/script.md`. Wait for the owner's yes first.
The cloud session can keep making voice and sound; the Mac only needs to render.
