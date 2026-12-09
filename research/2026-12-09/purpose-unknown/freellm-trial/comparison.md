# Free-model trial: Sound Designer review (stage 4), Purpose: Unknown v2

**Status: trial only. It is NOT part of the official review or the 72/100 score.**

- **Route:** a local FreeLLMAPI instance in this session, `model: gpt-oss-120b`, routed via `groq/openai/gpt-oss-120b`.
- **Input:** both reviewers got the same brief (`prompt.txt`): the sound-designer role, a reviewers.md excerpt, a production.md excerpt, package §15, beats.json v2 and the beatcheck output. The free model received these files pasted into the prompt. The official reviewer read them itself and also ran beatcheck.
- **Cost:** 6,174 tokens (4,663 in, 1,511 out, of which 820 were reasoning). Took 3.4 s. Billed to Groq's free tier.
- **Official reviewer:** `stage4/sound_designer.json` used 104,704 tokens. That total includes its own file reads, so the two numbers are not like-for-like.

The NVIDIA second opinion could not run. FreeLLMAPI's built-in catalog has `mistral-large-3-675b` and `nemotron-3-ultra-550b` disabled or unmapped, and the catalog feed (api.freellmapi.co) is not reachable from this environment.

## Issue-by-issue comparison

| Official reviewer's issue (severity) | Free model |
|---|---|
| Cues lack layer/level/reason (major) | ✅ Caught (major). |
| **Ona is female but cast with the male voice bm_lewis (major)** | ❌ **Missed.** This is a real casting error. |
| Loop seam: hard stop, plus an unmotivated 23.1 ding (major) | ✅ Partly caught. It suggests fades but keeps the ding. |
| No silence before reveals at 7.5 and 19.0 (minor) | ◑ Caught only the 19.0 one, less precisely. |
| Whispers: Kokoro has no whisper mode (minor) | ◑ Caught as an intelligibility issue, but missed the engine limit. |
| Scrape alone carries the hook in 0–1.3 s (minor) | ❌ Missed. |
| — | ➕ New: there is no VO reference level for the −14 LUFS target. Plausible, minor. |

## Verdict

The free model found about 4 of the official reviewer's 6 issues, at about 6% of the tokens. It missed the most concrete error: a female character cast with a male voice. It also missed the engine-specific constraint about whispers.

It is usable as a **cheap first pass** on issues-only roles, with the official reviewer still owning the decision. It is **not** a replacement for any scoring or gatekeeper role.

One weakness of FreeLLMAPI itself: with `model: "auto"` it once routed a request to `gpt-oss-safeguard-20b`, which is a safety-filter model. Any real use should pin a specific model.
