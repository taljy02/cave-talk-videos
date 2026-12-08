---
name: yt-viral-tags
description: Find the most viral YouTube videos/Shorts for a topic or a series of videos, read their titles, tags and descriptions, and write search-optimised YouTube titles, tags and descriptions modelled on them. Use for "find the best tags", "look at viral videos and give me tags/keywords", "title and description like this successful video", "how would people search this".
---

# YouTube viral tags & titles

Goal: titles, tags and descriptions copied from what already works, phrased the way people type in the search bar.

## Steps

1. **Topics → search phrases.** For each video (or each part of a series) write 2–3 phrases a real person would type: "X vs reality", "when you X", "X be like", "how to stop X", "feeling X". No series names, no "Part 1/5".
2. **Scrape search.** Run:
   `python3 .claude/skills/yt-viral-tags/scripts/yt_search.py "phrase 1" "phrase 2" ...`
   Output is JSON lines sorted by views per query (`short: true` = Shorts). If a query returns nothing, rephrase and retry once.
   If the user gives a specific video URL instead, skip to step 3 with that ID.
3. **Read metadata.** Call `vidiq_balance`, then ONE `vidiq_get_videos_by_ids` call (5 credits, up to 50 IDs) with the top ~15–20 by views, Shorts first, relevant to the topic. It returns title, description, tags, views, outlierScore.
   No credits: work from the scraped titles (they carry the title hashtags) and say tags were not readable.
4. **Find the pattern.** Note: where the keyword sits in the title, emojis, hashtags in title, tag count, description length. (Observed so far: viral Shorts usually have 0–3 tags and empty/one-line descriptions — the title does the work.)
5. **Write per video:**
   - **Title** ≤ 70 chars: search phrase first, 1–2 emojis, end with `#shorts` (+1 topic hashtag if room).
   - **Tags** 8–12, comma-separated: exact search phrases first, then the viral videos' real tags that fit, then broad ones (`relatable, funny, shorts`). Include common misspellings if a viral video uses them (e.g. `phycology`).
   - **Description**: one hook line + `Part X/5` for series + 3–5 hashtags.

## Output

Short findings (what top videos have in common, with view counts), then a table: Part | Title | Tags, then one example description. Say how many vidIQ credits were used and what was not checked (e.g. search volume).

## Cave Talk context

Channel: The Cave Talk — caveman stick-figure Shorts about life in your 20s; lesson-at-the-end skits. Use 🪨 in descriptions. Voice profile: `voice.md` in this repo.
