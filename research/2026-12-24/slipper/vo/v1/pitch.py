import sys, subprocess, numpy as np
for f in sys.argv[1:]:
    y = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout, np.float32); N = 800; P = []; tot = 0; mx = np.sqrt((y**2).mean())
    for i in range(0, len(y) - 2 * N, 160):
        x = y[i:i + N]; 
        if np.sqrt((x**2).mean()) < mx * 0.35: continue
        tot += 1; c = np.array([np.dot(x, y[i + l:i + l + N]) / (np.linalg.norm(x) * np.linalg.norm(y[i + l:i + l + N]) + 1e-9) for l in range(40, 230)]); b = c.max()
        if b > 0.6: k = np.where(c > 0.92 * b)[0]; j = k[0]; 
        else: continue
        while j + 1 < len(c) and c[j + 1] > c[j]: j += 1
        P.append(16000 / (j + 40))
    P = np.array(P) if P else np.array([1.]); s = 12 * np.log2(P / np.median(P)); print(f"{f:14} voiced {len(P)/max(tot,1):.2f} f0 {np.median(P):4.0f} spread {np.percentile(s,90)-np.percentile(s,10):4.1f}st")
