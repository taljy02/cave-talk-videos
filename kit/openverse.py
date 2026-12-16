#!/usr/bin/env python3
"""Openverse sound-effect search + download (https://api.openverse.org, the openly licensed media index).

Only licences the channel may use commercially: CC0, public domain mark and CC BY (never NC or ND).
Every download gets a credit file; CC BY sounds must be credited in the video description.

  python3 kit/openverse.py search "door creak" [--n 10] [--music] [--max 8]   # --max = longest clip in seconds
  python3 kit/openverse.py get <id> <out_dir>                                 # downloads + <id>.credit.json
  python3 kit/openverse.py credits <out_dir>                                  # credit lines for the description

Anonymous use is rate limited (Openverse throttles: the error says how long to wait). If OPENVERSE_TOKEN is set
(an access token from Openverse's free API registration), it is sent as a Bearer token for higher limits.
Downloads are untrusted data: keep <out_dir> separate from code and only read the files with ffmpeg/ffprobe."""
import json, os, pathlib, sys, urllib.parse, urllib.request, urllib.error

API = "https://api.openverse.org/v1/audio/"
LICENSES = "cc0,pdm,by"
UA = "cave-talk-video-tools/1.0"

def call(url):
    h = {"User-Agent": UA}
    if os.environ.get("OPENVERSE_TOKEN"): h["Authorization"] = f"Bearer {os.environ['OPENVERSE_TOKEN']}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=30) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:300]
        sys.exit(f"Openverse HTTP {e.code}: {body}" + ("\n(throttled: wait the time shown, or set OPENVERSE_TOKEN)" if e.code == 429 else ""))

def search(q, n=10, music=False, max_s=None):
    p = {"q": q, "license": LICENSES, "page_size": min(50, n * 2), "category": "music" if music else "sound_effect"}
    if max_s: p["length"] = "short" if max_s <= 30 else "medium"
    rows = []
    for r in call(API + "?" + urllib.parse.urlencode(p)).get("results", []):
        d = (r.get("duration") or 0) / 1000
        if max_s and d and d > max_s: continue
        rows.append({"id": r["id"], "title": r.get("title", ""), "creator": r.get("creator", ""), "license": r.get("license", ""), "license_version": r.get("license_version", ""),
                     "license_url": r.get("license_url", ""), "duration_s": round(d, 2), "source": r.get("source", ""), "landing": r.get("foreign_landing_url", ""), "url": r.get("url", "")})
        if len(rows) >= n: break
    return rows

def get(rid, out):
    r = call(API + urllib.parse.quote(rid) + "/")
    lic = (r.get("license") or "").lower()
    if lic not in ("cc0", "pdm", "by"): sys.exit(f"refused: licence {lic!r} is not CC0 / PDM / CC BY")
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    ext = pathlib.Path(urllib.parse.urlparse(r["url"]).path).suffix or ".mp3"
    f = out / f"{rid}{ext}"
    with urllib.request.urlopen(urllib.request.Request(r["url"], headers={"User-Agent": UA}), timeout=60) as resp: f.write_bytes(resp.read())
    credit = {"id": rid, "file": f.name, "title": r.get("title"), "creator": r.get("creator"), "license": lic, "license_version": r.get("license_version"),
              "license_url": r.get("license_url"), "landing": r.get("foreign_landing_url"), "needs_credit": lic == "by"}
    (out / f"{rid}.credit.json").write_text(json.dumps(credit, indent=1))
    print(json.dumps(credit, indent=1)); return credit

def credits(out):
    for c in sorted(pathlib.Path(out).glob("*.credit.json")):
        d = json.loads(c.read_text())
        if d["needs_credit"]: print(f'"{d["title"]}" by {d["creator"]}, {d["landing"]} , licensed CC BY {d["license_version"]} ({d["license_url"]})')

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == "search":
        n = int(a[a.index("--n") + 1]) if "--n" in a else 10; mx = float(a[a.index("--max") + 1]) if "--max" in a else None
        for r in search(a[1], n, "--music" in a, mx): print(json.dumps(r, ensure_ascii=False))
    elif a[0] == "get": get(a[1], a[2])
    elif a[0] == "credits": credits(a[1])
    else: sys.exit(__doc__)
