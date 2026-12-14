# Frame-by-frame study: shot boundaries, camera move per shot, light/colour per shot.
import cv2, numpy as np, sys, json
def study(path, fps=15):
    cap = cv2.VideoCapture(path); src = cap.get(cv2.CAP_PROP_FPS); step = max(1, round(src / fps)); frames = []; i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        if i % step == 0: frames.append(cv2.resize(f, (270, 480)))
        i += 1
    dt = step / src; G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in frames]
    # cut = histogram correlation drop AND big pixel change (captions alone don't trigger)
    def hist(f): h = cv2.calcHist([cv2.cvtColor(f, cv2.COLOR_BGR2HSV)], [0, 1], None, [30, 16], [0, 180, 0, 256]); return cv2.normalize(h, h).flatten()
    H = [hist(f) for f in frames]; cuts = [0]
    for k in range(1, len(frames)):
        c = cv2.compareHist(H[k - 1], H[k], cv2.HISTCMP_CORREL); d = np.abs(G[k].astype(float) - G[k - 1]).mean()
        if (c < 0.6 and d > 18) or d > 40:
            if k - cuts[-1] >= 3: cuts.append(k)
    cuts.append(len(frames)); shots = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < 2: continue
        # camera motion from dense flow on the middle band (avoid captions at ~60% height)
        pans, tilts, zooms = [], [], []
        for k in range(a + 1, b):
            p, q = G[k - 1][40:260], G[k][40:260]
            fl = cv2.calcOpticalFlowFarneback(p, q, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            pans.append(np.median(fl[..., 0])); tilts.append(np.median(fl[..., 1]))
            h, w = p.shape; yy, xx = np.mgrid[0:h, 0:w]; rx, ry = xx - w / 2, yy - h / 2; r = np.hypot(rx, ry) + 1e-3
            zooms.append(np.median((fl[..., 0] * rx + fl[..., 1] * ry) / r / r) * 100)
        sec = (b - a) * dt
        pan, tilt, zoom = [float(np.mean(v)) / dt * 1 for v in (pans, tilts, zooms)]  # px/s at 270 wide, zoom %/s
        mag = abs(pan) + abs(tilt)
        move = "static" if mag < 3 and abs(zoom) < 1.5 else ("push-in" if zoom > 1.5 and mag < 12 else "pull-out" if zoom < -1.5 and mag < 12 else ("pan/track " + ("L" if pan > 0 else "R")) if abs(pan) >= abs(tilt) else ("tilt/crane " + ("down" if tilt > 0 else "up")))
        seg = np.concatenate([frames[k].reshape(-1, 3) for k in range(a, b, max(1, (b - a) // 4))]).astype(float)
        Y = seg @ [0.114, 0.587, 0.299]; dark = seg[Y < np.percentile(Y, 20)].mean(0); light = seg[Y > np.percentile(Y, 85)].mean(0)
        shots.append(dict(t=round(a * dt, 2), len=round(sec, 2), move=move, pan=round(pan, 1), tilt=round(tilt, 1), zoom=round(zoom, 1),
                          luma=round(float(Y.mean())), shadow_rgb=[int(x) for x in dark[::-1]], highlight_rgb=[int(x) for x in light[::-1]]))
    return shots
for p in sys.argv[1:]:
    S = study(p); L = [s["len"] for s in S]
    print("==", p.split("/")[-2], "shots:", len(S), "median len:", round(float(np.median(L)), 2), "s; moving:", sum(s["move"] != "static" for s in S), "/", len(S))
    for s in S: print("  ", s)
