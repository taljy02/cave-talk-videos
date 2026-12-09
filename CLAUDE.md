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
   - The owner removed the Groq and NVIDIA connections on 2026-12-09. Don't add any provider without the owner asking. Keys go only in the environment's network secrets, never pasted.

The video work itself follows `.claude/skills/yt-studio/SKILL.md`, North star first.
