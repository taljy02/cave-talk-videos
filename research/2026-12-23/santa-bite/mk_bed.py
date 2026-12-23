"""Music bed, synthesised here: "Jingle Bells" (J. Pierpont, 1857, public domain). Sneaky minor-key pizzicato until just before the bite, silence,
then bright bells + sleigh bells from the nose glow to the end. Shot times come from script.json's cut."""
import json, pathlib, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
H = pathlib.Path(__file__).parent; SR = 44100; T = json.loads((H / "timing.json").read_text()); SH = {c: (a, b) for c, a, b, _ in T["shots"]}; END = T["end"]
at = lambda c, lt: SH[c][0] + lt / 2 * (SH[c][1] - SH[c][0])
STOP, GLOW = at(8, 0.42), at(8, 1.28); rng = np.random.default_rng(4); out = np.zeros((int((END + 1) * SR), 2))
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x[:len(out) - i]
    if i >= 0 and len(x): out[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); out[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)
def pizz(m, d=0.5):  # plucked string: decaying harmonics, upper ones die first
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f(m) * k * t) * np.exp(-t * (5 + 3.2 * k)) / k ** 1.1 for k in range(1, 9)) * np.minimum(1, t / 0.002) * 0.5
def bell(m, d=1.6):
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f(m) * r * t) * np.exp(-t * q) for r, a, q in [(1, 1, 3), (2, .6, 4), (3, .25, 6), (4.2, .3, 8), (5.4, .15, 11)]) * np.minimum(1, t / 0.001) * 0.4
def bass(m, d=0.35):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f(m) * t) + 0.35 * np.sin(4 * np.pi * f(m) * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.004)
hp = butter(4, 5200, "hp", fs=SR, output="sos")
def sleigh(d=0.13):
    t = np.arange(int(d * SR)) / SR; return sosfilt(hp, rng.normal(size=len(t))) * np.exp(-t * 26) * np.minimum(1, t / 0.004) * 0.5
def chime(m, t, g, pan=0): put(bell(m), t, g, pan)
# (scale step, beats); 0 = C. The chorus, first half and second half
A = [(4, 1), (4, 1), (4, 2), (4, 1), (4, 1), (4, 2), (4, 1), (7, 1), (0, 1.5), (2, .5), (4, 4)]
B = [(5, 1), (5, 1), (5, 1.5), (5, .5), (5, 1), (4, 1), (4, 1), (4, .5), (4, .5), (4, 1), (2, 1), (2, 1), (4, 1), (2, 2), (7, 2)]
minor = {4: 3}
beat = 60 / 132; t = 0.0; n = 0
while t < STOP:  # sneaky: melody low and plucked, tip-toe bass on every beat
    for s, b in (A, B)[n % 2]:
        if t < STOP: put(pizz(60 + minor.get(s, s) + (12 if n == 2 else 0)), t, 0.55, 0.15)
        t += b * beat
    n += 1
for k in range(int(STOP / beat) + 1):
    tb = k * beat
    if tb < STOP: put(bass([36, 43, 39, 43][k % 4]), tb, 0.5, -0.1); (k % 2) and put(pizz(67 if k % 4 == 1 else 63, 0.2), tb + beat / 2, 0.16, -0.4)
i = int(STOP * SR); r = int(0.05 * SR); out[i - r:i] *= np.linspace(1, 0, r)[:, None]; out[i:] = 0
beat = (END - GLOW - 0.1) / 16  # joyful: the four chorus bars land exactly on the end
t = GLOW
for s, b in A: chime(72 + s, t, 0.5, 0.1); chime(84 + s, t, 0.2, -0.2); put(pizz(60 + s), t, 0.35); t += b * beat
for k in range(32): put(sleigh(), GLOW + k * beat / 2, 0.32 if k % 2 == 0 else 0.18, 0.35)
for k, c in enumerate([48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 53, 53, 48, 48, 48, 48]):
    put(bass(c - 12 if k % 2 == 0 else c - 5), GLOW + k * beat, 0.55); [put(pizz(c + 12 + q, 0.3), GLOW + (k + .5) * beat, 0.12, -0.3) for q in (0, 4, 7)]
ir = rng.normal(size=(int(0.9 * SR), 2)) * np.exp(-np.arange(int(0.9 * SR)) / SR * 6)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(out[:, c], ir[:, c])[:len(out)] for c in (0, 1)], 1); a, b = int((STOP + 0.12) * SR), int(GLOW * SR); wet[a:b] *= np.exp(-np.arange(b - a) / SR * 14)[:, None]
out = out + 0.16 * wet; out = np.tanh(out / np.abs(out).max() * 1.1) * 0.8
with wave.open(str(H / "audio/assets/music/bed.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
print("bed", round(len(out) / SR, 2), "s; silence", round(STOP, 2), "->", round(GLOW, 2))
