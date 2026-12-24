"""Original music bed, synthesised here: a tiptoe pizzicato riff for the hunt, a trembling standoff, silence for the smack, a sulky reprise,
then a music-box lullaby that stops dead when she comes back. Times come from timing.json, so it follows the cut."""
import json, pathlib, wave
import numpy as np
from scipy.signal import fftconvolve
H = pathlib.Path(__file__).parent; SR = 44100; T = json.loads((H / "timing.json").read_text()); SH = {c: (a, b) for c, a, b, _ in T["shots"]}; END = T["end"]
rng = np.random.default_rng(9); out = np.zeros((int((END + 1) * SR), 2)); f = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x[:len(out) - i]
    if i >= 0 and len(x): out[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); out[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)
def pizz(m, d=0.45):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f(m) * k * t) * np.exp(-t * (5 + 3.2 * k)) / k ** 1.1 for k in range(1, 9)) * np.minimum(1, t / 0.002) * 0.5
def box(m, d=1.4):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f(m) * t) * np.exp(-t * 3.5) + 0.35 * np.sin(2 * np.pi * f(m) * 4 * t) * np.exp(-t * 9)) * np.minimum(1, t / 0.001) * 0.4
def bass(m, d=0.32):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f(m) * t) + 0.35 * np.sin(4 * np.pi * f(m) * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.004)
def fade(a, b):  # cut the music between two times
    i, j, r = int(a * SR), int(b * SR), int(0.04 * SR); out[i - r:i] *= np.linspace(1, 0, r)[:, None]; out[i:j] = 0
def tiptoe(a, b, beat, g=1.0, up=0):
    riff = [(0, .5), (3, .5), (6, .5), (7, .5), (6, .5), (3, .5), (1, 1), (0, .5), (3, .5), (7, .5), (10, .5), (8, .5), (7, .5), (3, 1)]; t, n = a, 0
    while t < b:
        s, d = riff[n % len(riff)]; put(pizz(62 + up + s), t, 0.5 * g, 0.2); t += d * beat; n += 1
    for k in range(int((b - a) / beat) + 1): put(bass([38, 45, 41, 44][k % 4] + (up > 6) * 0), a + k * beat, 0.5 * g, -0.1)
beat = 60 / 126; tiptoe(SH[1][0], SH[5][0], beat); tiptoe(SH[5][0], SH[6][0], beat * 0.84, 1.1, 5); tiptoe(SH[6][0], SH[7][0], beat, 0.8)
a, b = SH[7]; tr = np.arange(int((b - a) * SR)) / SR  # standoff: rising tremolo strings and a slow knock
for m, p in ((50, -.4), (57, .1), (62, .4), (63, .2)): put(np.sin(2 * np.pi * f(m) * tr + 0.4 * np.sin(2 * np.pi * 6 * tr)) * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * tr)) * np.linspace(0.15, 1, len(tr)) * 0.16, a, 1, p)
for k in range(4): put(bass(33, 0.5), a + k * (b - a) / 4, 0.8)
smack = SH[8][0] + 0.12; tiptoe(T["bite"] + 0.45, SH[9][0], beat * 1.15, 0.7, -5)
z = SH[9][0] + 0.55; lul = [(79, .5), (76, .25), (72, .5), (74, .25), (76, .5), (72, .5)]; t = z
for m, d in lul:
    if t < END - 1.2: put(box(m), t, 0.5, 0.1); put(box(m - 12), t, 0.18, -0.2); t += d * 0.78
ir = rng.normal(size=(int(0.8 * SR), 2)) * np.exp(-np.arange(int(0.8 * SR)) / SR * 7)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
out += 0.15 * np.stack([fftconvolve(out[:, c], ir[:, c])[:len(out)] for c in (0, 1)], 1); fade(smack, T["bite"] + 0.4); fade(END - 1.2, END + 1)
out = np.tanh(out / np.abs(out).max() * 1.1) * 0.8
with wave.open(str(H / "audio/assets/music/bed.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
print("bed", round(len(out) / SR, 2), "s")
