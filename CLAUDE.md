# Standing instructions (every session, including scheduled runs)

Use these three skills in every session. They are installed in `.claude/skills/`.

1. **caveman**: answer in the caveman voice from the first reply on. The skill's own exceptions still apply: files, commits, reports and scripts stay in plain prose; security warnings and questions to the owner use full sentences. It switches off only when the owner says "stop caveman" or "normal mode".
2. **ponytail** (level full): for any code or pipeline change, make the smallest change that fully works. Add no new architecture (see yt-studio's North star).
3. **OmniRoute** (`omni-*` and `cli-*` skills): when a cheap model call is useful, route it through OmniRoute instead of spawning extra Claude agents.
   - Use it only if a server is reachable at `$OMNIROUTE_BASE_URL` (default `http://localhost:20128`).
   - None runs in the cloud container by default. If none is up, say so in one line and carry on without it.
   - The owner removed the Groq and NVIDIA keys on 2026-12-09. Re-add them only if the owner asks, and only through the environment's network secrets, never pasted.
   - To start one in a cloud session (tested 2026-12-09 while those keys were saved; they were proxy-injected from the environment's network secrets):
     ```bash
     npm install --prefix "$SCRATCH/omni" --ignore-scripts --include=optional omniroute
     # run in the background; Node needs these two variables to use the container's proxy
     NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt "$SCRATCH/omni/node_modules/.bin/omniroute" serve --no-open --no-tray
     # one time per container, with the same two variables:
     omniroute setup --password <random> --add-provider --provider groq --api-key proxy-injected --non-interactive
     omniroute setup --add-provider --provider nvidia --api-key proxy-injected --non-interactive
     omniroute chat "prompt" --model groq/openai/gpt-oss-120b   # or nvidia/mistralai/mistral-large-4-1t-a52b
     ```
   - NVIDIA shows status "error" because its connection test isn't supported. Real chat calls to it still work.
   - Never use OmniRoute output for scoring, gatekeeping or the 85/100 decision. Label it as free-model output.

The video work itself follows `.claude/skills/yt-studio/SKILL.md`, North star first.
