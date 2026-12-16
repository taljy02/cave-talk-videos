# Story Short checks (rules from ricks-clips-study.md + cartoon-shorts-method.md, 2026-12-16).
# Usage: python3 story_check.py video.mp4 [--from 0 --to 25]   -> prints JSON with numbers and PASS/FAIL per rule.
# Same measurement as the Rick's Clips study: hard cuts (histogram + pixel jump), "moving" frames (mean frame difference > 1.2 at 270x480),
# near-white frames (> 35 % of pixels above 235), and the 1-frame-per-second novelty test (two alike seconds in a row in the first 25 s = rebuild).
import cv2, numpy as np, sys, json

def check(path):
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS); G, H, white, frames = [], [], [], []
    while True:
        ok, f = cap.read()
        if not ok: break
        s = cv2.resize(f, (270, 480)); frames.append(s); G.append(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.int16))
        h = cv2.calcHist([cv2.cvtColor(s, cv2.COLOR_BGR2HSV)], [0, 1], None, [30, 16], [0, 180, 0, 256]); H.append(cv2.normalize(h, h).flatten())
        white.append(float((s.min(axis=2) > 235).mean()))
    n = len(G); dur = n / fps
    diff = [float(np.abs(G[k] - G[k - 1]).mean()) for k in range(1, n)]
    cuts = []
    for k in range(1, n):
        c = cv2.compareHist(H[k - 1], H[k], cv2.HISTCMP_CORREL)
        if ((c < 0.6 and diff[k - 1] > 18) or diff[k - 1] > 40) and (not cuts or k - cuts[-1] > fps * 0.3): cuts.append(k)
    moving = float(np.mean([d > 1.2 for d in diff]))
    # 1 fps novelty: mean difference between second s and s-1 (on a blurred copy so grain/captions don't count)
    B = [cv2.GaussianBlur(G[min(n - 1, int(s * fps))].astype(np.uint8), (0, 0), 3).astype(np.int16) for s in range(int(dur) + 1)]
    sim = [float(np.abs(B[s] - B[s - 1]).mean()) for s in range(1, len(B))]
    alike = [s for s in range(1, len(sim)) if s < 25 and sim[s] < 6 and sim[s - 1] < 6]
    whiteBad = [round(k / fps, 2) for k, w in enumerate(white) if w > 0.35]
    r = {"duration": round(dur, 2), "hard_cuts": len(cuts), "cut_times": [round(k / fps, 2) for k in cuts], "avg_shot_s": round(dur / (len(cuts) + 1), 2),
         "moving_frames": round(moving, 3), "near_white_frames": len(whiteBad), "near_white_at": whiteBad[:20], "alike_seconds_first25": alike}
    r["rules"] = {"length 45-65 s": 45 <= dur <= 65, "camera moving >= 90 % of frames": moving >= 0.9, "hard cuts <= 18 (scene changes by dissolve/travel)": len(cuts) <= 18,
                  "no near-white frames (> 35 %)": not whiteBad, "something new every second, first 25 s": not alike}
    return r

if __name__ == "__main__":
    print(json.dumps(check(sys.argv[1]), indent=1))
