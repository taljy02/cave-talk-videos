# Standing instructions (every session, including scheduled runs)

Use these skills in every session. They are installed in `.claude/skills/`.

1. **caveman**: answer in the caveman voice from the first reply on. The skill's own exceptions still apply: files, commits, reports and scripts stay in plain prose; security warnings and questions to the owner use full sentences. It switches off only when the owner says "stop caveman" or "normal mode".
2. **ponytail** (level full): for any code or pipeline change, make the smallest change that fully works. Add no new architecture (see yt-studio's North star).
3. **ECC video skills** (`video-editing`, `remotion-video-creation`, `manim-video`, `tasteforge-video`, `short-video-distribution`, `content-engine`, `brand-voice`, `social-publisher`, `story-lifecycle`, `market-research`): use them where they fit the video work.
   - `brand-voice` must agree with `voice.md`; if they conflict, `voice.md` wins.
   - Never publish or schedule a post (`social-publisher`) without the owner's explicit go-ahead.

4. **agent-browser**: use it for any browser task (opening pages, screenshots, scraping a page).
   - The CLI is not preinstalled. Install it once per session: `npm install --prefix "$SCRATCH/ab" agent-browser`.
   - Run it with the container's Chromium: `AGENT_BROWSER_EXECUTABLE_PATH=/opt/pw-browsers/chromium "$SCRATCH/ab/node_modules/.bin/agent-browser" open <url>` (tested 2026-12-09).
   - Before the first command, load its real guide: `agent-browser skills get core`.
   - Only hosts allowed by the environment's network load (www.youtube.com yes; images on i.ytimg.com no).
   - Never log in, post, or submit a form on the owner's behalf without asking.

5. **last30days**: use it when recent audience talk about a topic helps a video idea.
   - In scheduled runs, one last30days run counts as one of the run's six searches. Use `--quick`.
   - No API keys are configured. Reddit and Hacker News only work if their hosts are allowed in the environment's network. If a run returns no data, say so and move on.

6. **HyperFrames** (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `style-sampling`, `reverse-any-video`, `remotion-to-hyperframes`, `slideshow`, `figma`): HeyGen's HTML-to-video toolkit. Use it when a scene or a whole Short is easier to build or render as HTML than in the stickman engine.
   - Skip the HyperFrames usage beacon (`npx hyperframes events`): the owner hasn't opted in, and scheduled runs have nobody to ask.
   - Never use `reverse-any-video` or `style-sampling` to copy another creator's video. Only rebuild our own videos or open styles.

7. **Claudex Loop** (`claudex-loop`, `claudex-route`, `codex-build`, `codex-review`): cross-check a plan or code change with OpenAI's Codex.
   - Use it only when the Codex CLI is installed and signed in. It isn't in the cloud container: if it's missing, say so in one line and continue without it.
   - It sends the plan or code to OpenAI. Never send owner personal details.

8. **impeccable**: design quality for anything built in HTML: HyperFrames scenes, title cards, covers, report pages. Video craft rules (brand.md, North star) still come first.

9. **OmniRoute** (`omni-*` and `cli-*` skills): when a cheap model call is useful, route it through OmniRoute instead of spawning extra Claude agents.
   - Use it only if a server is reachable at `$OMNIROUTE_BASE_URL` (default `http://localhost:20128`). None runs in the cloud container by default. If none is up, say so in one line and carry on.
   - Never use OmniRoute output for scoring, gatekeeping or the 85/100 decision. Label it as free-model output.
   - Starting one in a cloud session (tested 2026-12-09):
     ```bash
     npm install --prefix "$SCRATCH/omni" --ignore-scripts --include=optional omniroute
     # run in the background; Node needs these two variables to use the container's proxy
     NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt "$SCRATCH/omni/node_modules/.bin/omniroute" serve --no-open --no-tray
     ```
   - The owner approved Groq and NVIDIA (reconnected 2026-12-09). Their keys live in the environment's network secrets and the proxy injects them, so pass `proxy-injected` as the key:
     `omniroute setup --add-provider --provider groq --api-key proxy-injected --non-interactive` (same for `nvidia`).
     Then e.g. `omniroute chat "prompt" --model groq/openai/gpt-oss-120b` or `--model nvidia/mistralai/mistral-large-4-1t-a52b`.
   - Add no other provider unless the owner asks. Keys go only in the network secrets, never pasted.

10. **3D engine: Three.js kit first** (owner's decision, 2026-12-11). All 3D scenes are built with `kit/stone-kit.js` (Three.js inside HyperFrames): about 0.3 s a frame, so a 2-minute 1080p video renders in about 20 minutes.
    - Kit speed rules: return a shadow key from `draw(t)` on static shots (shadow map is reused); `InstancedMesh` for repeated objects; no image swaps per frame (the old grain swap leaked memory); one subtitle element driven by the timeline, not one clip per line.
    - Software GL is slowest on shrunk, bump-mapped textures: use `mat.blocksFar()` (no bump) for anything seen from far away, keep texture anisotropy at 1, and never clip many-layer objects (build the cut shape directly). Profile with an `hf-seek` loop in plain Playwright before a long render (the 2-minute pyramid went from 6 s to 0.3 s per frame this way).
    - No flicker: `stage({ssaa: 2})` (renders 2x, browser scales down; about 3x cost). ssaa must be a whole number: 1.4 made the image jump every third frame. Check flicker with a single-browser hf-seek loop that reads brightness per frame (no frame-to-frame zig-zag over 0.5). A camera moving slowly past nearby small props (the pyramid sledges) shimmered even at 2x; lock the camera off for close shots and let cuts carry the motion, `fitShadow` snaps to shadow texels, grain `still: true`, no pulsing emissive, offset coplanar layers by 0.4 m+ on big sets, near plane follows camera distance.
    - People: `person({pose, expr})` flat 2D billboards (poses stand/pull/push/hammer/pour/cheer/row; faces neutral/strain/smile/surprise/wow/proud); swap with `setPerson`. Keep them big enough on screen to read the face.
    - Examples: `research/2026-12-10/stonehenge-kit/` (Short) and `research/2026-12-11/pyramid/` (2-minute 16:9 explainer with `script.json` -> `build.py` -> `hf/`).
11. **Blender skills** (`blender-director`, `animation`, `camera-cinematography`, `lighting`, `cartoon-style`, `stylized-style`, `character-artist`, `rigging`, `stop-motion-craft-style`, `compositing`, `rendering`): only for complex shots the kit can't do (real soft bounced light, fluids, cloth, detailed sculpted models). Cycles on CPU costs about 6 s a frame; avoid it otherwise.
   - Blender (4.0.2) is installed by the environment's setup script whenever a fresh container starts. If `blender` is missing, run `apt-get install -y --no-install-recommends blender`.
   - Render headless with Cycles on the CPU, denoising off (this build has no OpenImageDenoise); Workbench and Eevee need a GPU/EGL the container lacks:
     `blender -b --factory-startup -P scene.py` with `scene.render.engine='CYCLES'; scene.cycles.device='CPU'; scene.cycles.use_denoising=False`.
   - The skills mention Blender MCP; it isn't set up here, so drive Blender with Python scripts instead.

12. **earshot** (`earshot`, `real-sound`): sound effects from words (`earshot make "WORDS" -o file.wav`) and full sound design. Prefer it over hand-synthesized effects.
   - The tool comes from the environment setup script. If `earshot` is missing: `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"`.
   - Read its first output line: when it says "earshot makes no X", the pick is only a guess. Then use `earshot build` with parts, or name an id with `sound=<id>`.
   - Listening tools (`earshot describe / match / realness`, needed by `real-sound`) need torch, transformers and librosa; the setup script installs the CPU versions (added 2026-12-16).
   - Tested 2026-12-09: `crowd/cheer` fits; "chisel on stone" wrongly matched keyboard taps; there's no boulder roll (build it).

13. **Openverse** (openly licensed media search, used through `media-use` / `real-sound`, or directly: `https://api.openverse.org/v1/audio/?q=...`): real recordings for sound effects.
   - Allowed hosts: `api.openverse.org`, `freesound.org`, `cdn.freesound.org`, `upload.wikimedia.org` (added 2026-12-10).
   - Use only CC0, public domain or CC BY. Never use NC (non-commercial) or ND: the channel may be monetized.
   - Credit every CC BY sound in the video description (title, creator, licence link).

The video work itself follows `.claude/skills/yt-studio/SKILL.md`, North star first.

14. **VoiceStudio** (`voicestudio` skill, added 2026-12-14): the narrator voice, replacing Kokoro for videos.
    - Backend checkout: `/home/user/debpalash/voicestudio` (clone `https://github.com/debpalash/voicestudio`). Setup: `OMNIVOICE_TORCH_VARIANT=cpu bun run setup:api`, then `uv pip install "voxcpm>=2.0.3"`.
    - Run: `OMNIVOICE_DEVICE=cpu OMNIVOICE_TTS_BACKEND=voxcpm2 uv run --no-sync uvicorn main:app --app-dir backend --host 127.0.0.1 --port 3900` (prefix `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt`).
    - Use the **VoxCPM2** engine only (Apache-2.0). Never use the default OmniVoice model: its weights are CC-BY-NC (non-commercial).
    - Narrator: `POST /generate` with `engine=voxcpm2`, `language=en`, `seed=7`, `instruct="A warm, deep, middle-aged American male documentary narrator, calm and confident, slight smile in the voice"`.
    - Speed on CPU: about 4.7 s of compute per second of audio. The first run downloads the weights from Hugging Face (hosts allowed 2026-12-14).

15. **ElevenLabs** (key added 2026-12-18): network secret for `api.elevenlabs.io`, header `xi-api-key`. Send `xi-api-key: proxy-injected` and the proxy inserts the real key.
    - Tested: text to speech works (`POST /v1/text-to-speech/<voice_id>`, model `eleven_multilingual_v2`).
    - Voice and delivery settings: `research/reference/elevenlabs_voice.md` (Liam, Eleven v3).
    - Plan is **free**: 10,000 characters a month. The free plan has no commercial licence and requires crediting ElevenLabs. So don't use it in a published video, which may be monetized, unless the owner upgrades or says so. Tests and previews are fine.
