# Standing instructions (every session, including scheduled runs)

Use these three skills in every session. They are installed in `.claude/skills/`.

1. **caveman**: answer in the caveman voice from the first reply on. The skill's own exceptions still apply: files, commits, reports and scripts stay in plain prose; security warnings and questions to the owner use full sentences. It switches off only when the owner says "stop caveman" or "normal mode".
2. **ponytail** (level full): for any code or pipeline change, make the smallest change that fully works. Add no new architecture (see yt-studio's North star).
3. **OmniRoute** (`omni-*` and `cli-*` skills): when a cheap model call is useful, route it through OmniRoute instead of spawning extra Claude agents.
   - Use it only if a server is reachable at `$OMNIROUTE_BASE_URL` (default `http://localhost:20128`).
   - None runs in the cloud container by default. If none is up, say so in one line and carry on without it.
   - Never use OmniRoute output for scoring, gatekeeping or the 85/100 decision. Label it as free-model output.

The video work itself follows `.claude/skills/yt-studio/SKILL.md`, North star first.
