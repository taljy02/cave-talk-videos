# 3D models (CC0)

Packs are by Quaternius (quaternius.com), all CC0 1.0 (public domain, no credit needed). They are kept out of git because each pack is 50–160 MB. Copy only the models a video uses into that video's `hf/assets/models/`.

## Download (cloud session)
Needs the agent-browser CLI installed in `$SCRATCH/ab` (see CLAUDE.md item 4). It also needs these hosts allowed: quaternius.com, itch.io, quaternius.itch.io, static.itch.io (allowed 2026-12-14).

```
SCRATCH=<scratchpad> kit/models/fetch_quaternius.sh stylizednaturemegakit medievalvillagemegakit fantasypropsmegakit
```

The script clicks through itch.io's free "No thanks, just take me to the downloads" flow, one pack at a time with a 25 s pause; itch.io answers 429 when hit fast. Zips land in `$SCRATCH/q/<pack>.zip`; unzip each into its own folder and use the `glTF/` files.

| Pack | Use it for |
|---|---|
| stylizednaturemegakit | trees, pines, bushes, grass, flowers, rocks, stone paths |
| medievalvillagemegakit | European village houses: brick, plaster and timber walls, roofs, doors, balconies, chimneys |
| fantasypropsmegakit | crates, barrels, tables, chairs, bookcases, bottles, lanterns, candles, maps and scrolls |

Older Quaternius packs (farm buildings, survival, toon shooter, tanks, cars, home interior, zombie kit) are hosted on Google Drive. That host is not allowed; ask the owner before adding it.

Load models with `loadModel(url)` from `kit/look.js`. It caches each file, clones it, and turns on shadows.
