#!/usr/bin/env python3
"""Hand-drawn v3 storyboard for 'Purpose: Unknown' (13 frames, 0-25 s). Drawn in PIL at 1080x1920 per frame.
Fixes the stage-2b cinematic blockers: visible fist + charcoal, profile stencil-making, rimmed palm match,
negative stencil in the museum, guard's cuff. Fixed scale: Bru's hand = 2.5x Tok's palm.
Usage: python3 draw_boards_v3.py <out_dir>   -> board-v3-1.png (0-9 s), board-v3-2.png (9-25 s)
"""
import sys, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
INK, OCH, TAN, SKIN, CREAM, RED, WALL, NIGHT, MUS, CHAR = '#1d140e', '#e2632b', '#c79c62', '#d9a872', '#f2e3bf', '#b8321f', '#d9c49a', '#2b2033', '#c9cfd6', '#2a2522'
ZONES = [(930, 640, 1080, 1700), (0, 1560, 1080, 1920), (0, 0, 1080, 110)]

def font(sz, bold=True):
    try: return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf', sz)
    except OSError: return ImageFont.load_default()

def palm(d, cx, cy, s, fill, outline=INK, lw=8, rot=0, fist=False):
    """Hand centred at (cx,cy); s = palm height. fist=True draws a closed fist."""
    def R(x, y):
        a = math.radians(rot); x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a); return (cx + x, cy + y)
    def poly(pts, **k): d.polygon([R(x, y) for x, y in pts], **k)
    w = s * 0.8
    if fist:
        poly([(-w/2, -s*0.3), (w/2, -s*0.3), (w/2, s*0.35), (-w/2, s*0.35)], fill=fill, outline=outline, width=lw)
        for i in range(4):
            x0 = -w/2 + i * w/4
            poly([(x0, -s*0.45), (x0 + w/4, -s*0.45), (x0 + w/4, -s*0.3), (x0, -s*0.3)], fill=fill, outline=outline, width=lw)
        poly([(-w/2 - s*0.12, -s*0.25), (-w/2, -s*0.25), (-w/2, s*0.1), (-w/2 - s*0.12, s*0.1)], fill=fill, outline=outline, width=lw)
        return
    poly([(-w/2, -s*0.05), (w/2, -s*0.05), (w/2*0.9, s*0.5), (-w/2*0.9, s*0.5)], fill=fill, outline=outline, width=lw)
    for i, (dx, ln) in enumerate(((-0.36, 0.42), (-0.12, 0.5), (0.12, 0.48), (0.35, 0.38))):
        fw = w * 0.2
        poly([(dx*w - fw/2, -s*0.05), (dx*w + fw/2, -s*0.05), (dx*w + fw/2, -s*(0.05 + ln)), (dx*w - fw/2, -s*(0.05 + ln))], fill=fill, outline=outline, width=lw)
    poly([(w/2, s*0.1), (w/2 + s*0.3, -s*0.12), (w/2 + s*0.38, -s*0.02), (w/2, s*0.3)], fill=fill, outline=outline, width=lw)

def mammoth(d, x, y, s, col=OCH, lw=10):
    d.ellipse([x, y, x + s, y + s*0.62], fill=col, outline=INK, width=lw)
    d.ellipse([x + s*0.78, y - s*0.12, x + s*1.12, y + s*0.3], fill=col, outline=INK, width=lw)
    d.line([(x + s*1.05, y + s*0.2), (x + s*1.1, y + s*0.55), (x + s*1.0, y + s*0.62)], fill=INK, width=lw*2)
    d.arc([x + s*0.86, y + s*0.12, x + s*1.06, y + s*0.36], 20, 160, fill=CREAM, width=lw)
    for lx in (0.12, 0.3, 0.6, 0.78): d.rectangle([x + s*lx, y + s*0.5, x + s*(lx + 0.1), y + s*0.82], fill=col, outline=INK, width=lw)

def face(d, cx, cy, r, mood='neutral', fill=SKIN, lw=10, look=0):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=INK, width=lw)
    for ex in (-0.35, 0.35):
        d.ellipse([cx + r*ex - r*0.1 + r*look, cy - r*0.2, cx + r*ex + r*0.1 + r*look, cy], fill=INK)
    m = [cx - r*0.35, cy + r*0.15, cx + r*0.35, cy + r*0.6]
    if mood == 'smile': d.arc(m, 10, 170, fill=INK, width=lw)
    elif mood == 'o': d.ellipse([cx - r*0.15, cy + r*0.25, cx + r*0.15, cy + r*0.6], outline=INK, width=lw)
    elif mood == 'smug': d.arc([m[0], m[1] - r*0.1, m[2], m[3]], 20, 120, fill=INK, width=lw)
    else: d.line([(cx - r*0.3, cy + r*0.4), (cx + r*0.3, cy + r*0.4)], fill=INK, width=lw)

def body(d, cx, top, h, fill=TAN, lw=12, arms=None):
    d.rounded_rectangle([cx - h*0.22, top, cx + h*0.22, top + h*0.55], radius=h*0.08, fill=fill, outline=INK, width=lw)
    d.line([(cx - h*0.1, top + h*0.55), (cx - h*0.14, top + h)], fill=INK, width=lw)
    d.line([(cx + h*0.1, top + h*0.55), (cx + h*0.14, top + h)], fill=INK, width=lw)
    for a in (arms or []): d.line(a, fill=INK, width=lw)

def caption(d, txt, y, col=INK, sz=110):
    f = font(sz); w = d.textlength(txt, font=f)
    d.text(((W - w) / 2, y), txt, font=f, fill=col, stroke_width=6, stroke_fill=CREAM)

def negative_stencil(d, cx, cy, s):
    d.ellipse([cx - s*0.85, cy - s*0.95, cx + s*0.85, cy + s*0.8], fill=RED)
    palm(d, cx, cy + s*0.1, s, WALL, outline=RED, lw=4)

# ---------------------------------------------------------------- frames (v4)
def slab(d, x, y, w, h, col=CREAM): d.rectangle([x, y, x + w, y + h], fill=col, outline=INK, width=12)

def f1(d):  # 0.0 s ECU: slab with wet mammoth; fist w/ knuckles + charcoal tip writes a full 'BR'; Tok's forearm+brush big
    d.rectangle([0, 0, W, H], fill=WALL); slab(d, 60, 160, 960, 1180); mammoth(d, 170, 300, 560)
    d.text((150, 760), 'BR', font=font(330), fill=CHAR)
    d.polygon([(260, 1920), (520, 1920), (640, 1300), (470, 1250)], fill=SKIN, outline=INK)  # Tok forearm from bottom
    palm(d, 590, 1250, 200, SKIN, rot=30, fist=True); d.line([(640, 1200), (760, 1000)], fill='#7a4b2a', width=26)
    d.ellipse([748, 960, 790, 1010], fill=OCH); d.line([(770, 1010), (772, 1150)], fill=OCH, width=12)  # wet tip + drip
    d.line([(-80, 1180), (210, 1010)], fill=SKIN, width=230)  # Bru wrist from x<0
    palm(d, 300, 960, 520, SKIN, rot=-30, fist=True)
    for k in range(4): d.arc([170 + k*70, 760, 240 + k*70, 830], 180, 360, fill=INK, width=10)  # knuckle lines
    d.line([(420, 760), (560, 600)], fill=CHAR, width=46); d.ellipse([545, 575, 585, 615], fill='#000000')  # charcoal tip on the R
    return '0.0 s', "ECU low: Bru's fist (knuckles, charcoal tip) cuts a full 'BR' through Tok's wet mammoth slab; Tok's arm + brush + drip"

def f2(d):  # 1.3 s: Bru presents slab, Ona hands him the haunch, Tok gapes; mitt 2.5x Tok palm
    d.rectangle([0, 0, W, H], fill=WALL)
    face(d, 700, 360, 120, 'smug'); body(d, 700, 480, 720)
    slab(d, 520, 780, 360, 250); mammoth(d, 560, 830, 150, lw=6); d.text((690, 900), 'BRU', font=font(64), fill=CHAR)
    palm(d, 900, 930, 260, SKIN, rot=10)
    face(d, 210, 620, 85, 'neutral', fill=CREAM); body(d, 210, 705, 520, fill=CREAM, arms=[(260, 820, 470, 900)])
    d.ellipse([420, 860, 560, 960], fill='#a8452a', outline=INK, width=8); d.line([(540, 910), (610, 890)], fill=CREAM, width=22)
    face(d, 260, 1200, 130, 'o'); d.rounded_rectangle([140, 1330, 380, 1560], radius=40, fill=TAN, outline=INK, width=12)
    palm(d, 420, 1420, 104, SKIN)
    caption(d, 'MINE.', 150)
    return '1.3 s', "snap-zoom out: Bru presents the slab; Ona hands HIM the haunch; Tok gapes (Bru's hand 2.5x Tok's)"

def f3(d):  # 4.0 s 3/4 back: Tok hides an unmarked bison slab behind his back; fist over shoulder signs it
    d.rectangle([0, 0, W, H], fill=WALL)
    d.ellipse([330, 300, 600, 570], fill='#5a3a22', outline=INK, width=12)  # back of head (hair)
    d.rounded_rectangle([300, 560, 640, 1100], radius=60, fill=TAN, outline=INK, width=12)
    slab(d, 260, 860, 420, 270); d.ellipse([300, 920, 560, 1060], fill='#7a4b2a', outline=INK, width=6); d.ellipse([520, 900, 620, 990], fill='#7a4b2a', outline=INK, width=6)
    d.line([(300, 990), (240, 940)], fill=SKIN, width=40); d.line([(640, 990), (700, 930)], fill=SKIN, width=40)
    d.text((330, 960), 'BRU', font=font(120), fill=CHAR)
    d.line([(980, 300), (760, 800)], fill=SKIN, width=150); palm(d, 700, 880, 380, SKIN, rot=-25, fist=True)
    d.line([(630, 860), (560, 980)], fill=CHAR, width=30)
    return '4.0 s', "hard cut, 3/4 back: Tok hides his new (bison) slab behind his back - Bru's fist reaches over his shoulder and signs it"

def f4(d):  # 5.0 s night: palm beside face at eye level
    d.rectangle([0, 0, W, H], fill=NIGHT); d.ellipse([700, 1250, 980, 1560], fill=OCH)
    face(d, 380, 860, 230, 'neutral', fill='#e0a060', look=0.35)
    palm(d, 760, 820, 380, '#e0a060', rot=-10)
    return '5.0 s', "night CU: palm raised beside his face, eyes going from palm to wall (firelight)"

def f5(d):  # 6.0 s profile: palm flat, fingers up; pipe; ochre cone from pipe tip over the hand edge
    d.rectangle([0, 0, W, H], fill=NIGHT); d.rectangle([760, 150, 1000, 1550], fill=WALL)
    face(d, 300, 760, 170, 'o', fill='#e0a060'); d.line([(440, 770), (600, 760)], fill=CREAM, width=26)
    d.line([(380, 960), (700, 960)], fill='#e0a060', width=70); palm(d, 740, 820, 330, '#e0a060', rot=0)
    d.polygon([(600, 760), (760, 560), (760, 1020)], fill='#d9622f')
    return '6.0 s', "profile: palm flat on the wall, fingers UP; bone pipe; ochre cone from pipe tip over the hand edge"

def f6(d):  # 7.5 s: crisp small negative stencil, fingers up
    d.rectangle([0, 0, W, H], fill=NIGHT); d.rectangle([90, 250, 930, 1400], fill=WALL)
    negative_stencil(d, 510, 800, 420); caption(d, 'TOK.', 1410, col=CREAM)
    return '7.5 s', "hand lifts: crisp small negative stencil (fingers up). Whisper: 'Tok.'"

def f7(d):  # 9.0 s WS: Ona points; stencil palm-size next to figures
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 560, 640, 110)
    face(d, 260, 820, 110, 'neutral', fill=CREAM); body(d, 260, 930, 600, fill=CREAM, arms=[(320, 1040, 500, 680)])
    caption(d, 'WHOSE?', 1280, sz=100)
    return '9.0 s', "WS: Ona points - the stencil is palm-sized next to the figures"

def f7b(d):  # 10.0 s MS Bru 'Mine.'
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 260, 560, 120)
    face(d, 640, 700, 160, 'smug'); body(d, 640, 860, 800); palm(d, 860, 1040, 300, SKIN, rot=15)
    caption(d, 'MINE.', 1300, sz=100)
    return '10.0 s', "MS: Bru steps in, smug, mitt raised (2.5x the stencil)"

def f8(d):  # 11 s overhead lid
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 540, 1150, 380)
    palm(d, 540, 560, 950, SKIN, rot=0)
    return '11 s', "overhead: Bru's mitt (2.5x) lifts 30% like a lid - the small stencil peeks out"

def f9(d):  # 14 s insert: palm fits, bare-rock rim
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 540, 900, 520)
    palm(d, 540, 935, 470, SKIN, rot=0)
    return '14 s', "insert: Tok's palm fits - a thin bare-rock rim round every finger (hold 12 frames)"

def f10(d):  # 15.5 s: Ona raises Tok's arm; haunch slides from Bru to Tok
    d.rectangle([0, 0, W, H], fill=WALL)
    face(d, 300, 760, 100, 'smile', fill=CREAM); body(d, 300, 860, 560, fill=CREAM, arms=[(360, 960, 470, 560)])
    face(d, 560, 820, 110, 'smile'); body(d, 560, 930, 560, arms=[(520, 1000, 480, 520)]); palm(d, 480, 470, 140, SKIN)
    face(d, 900, 900, 90, 'o'); body(d, 900, 990, 480)
    d.ellipse([620, 1360, 840, 1490], fill='#a8452a', outline=INK, width=10); d.line([(800, 1425), (880, 1405)], fill=CREAM, width=28)
    d.line([(860, 1470), (900, 1470)], fill=INK, width=6)
    return '15.5 s', "WS: Ona raises Tok's arm; the half-eaten haunch slides from Bru (right) to Tok"

def f11(d):  # 17 s: Bru scrawls BRU next to the stencil anyway
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 260, 520, 220)
    face(d, 560, 900, 220, 'neutral', look=-0.3)
    palm(d, 780, 560, 380, SKIN, rot=-20, fist=True); d.line([(720, 500), (640, 420)], fill=CHAR, width=34)
    d.text((440, 380), 'BRU', font=font(120), fill=CHAR)
    caption(d, 'MINE WAS', 1250, sz=96); caption(d, 'BIGGER.', 1370, sz=96)
    return '17 s', "MCU: Bru, deadpan, scrawls BRU next to Tok's stencil anyway: 'Mine was bigger.'"

def f12(d):  # 19-23 s museum: small stencil + faded BRU (no smear); 3-line label
    d.rectangle([0, 0, W, H], fill=MUS); d.rectangle([80, 220, 860, 1180], fill=WALL)
    negative_stencil(d, 300, 700, 300); d.text((470, 560), 'BRU', font=font(130), fill='#8f857a')
    d.rectangle([90, 1230, 850, 1520], fill=CREAM, outline=INK, width=6)
    for i, t in enumerate(('Hand stencil.', 'Very old.', 'Purpose: ?')): d.text((130, 1250 + i*88), t, font=font(76), fill=INK)
    return '19-23 s', "museum: Tok's small stencil + faded charcoal BRU beside it; label; VO 'Tok.' 21.5 s"

def f13(d):  # 23 s: guard's hand at the frame-0 fist position, stencil partly visible, same label
    d.rectangle([0, 0, W, H], fill=MUS); d.rectangle([80, 220, 860, 1180], fill=WALL)
    negative_stencil(d, 300, 700, 300); d.text((470, 560), 'BRU', font=font(130), fill='#8f857a')
    d.rectangle([90, 1230, 850, 1520], fill=CREAM, outline=INK, width=6)
    for i, t in enumerate(('Hand stencil.', 'Very old.', 'Purpose: ?')): d.text((130, 1250 + i*88), t, font=font(76), fill=INK)
    d.line([(-80, 1180), (210, 1010)], fill='#2f3e5c', width=230)
    palm(d, 300, 960, 520, '#e0c9a6', rot=-30, fist=True); d.line([(420, 760), (560, 600)], fill='#1f4fbf', width=46)
    return '23 s', "guard's hand (navy cuff, marker) at the frame-0 fist position, same label -> match cut to frame 0"

def strip(frames, title, out):
    sc, pad, head = 0.3, 18, 60
    fw, fh = int(W*sc), int(H*sc)
    img = Image.new('RGB', (pad + len(frames)*(fw + pad), head + fh + 110), 'white'); d = ImageDraw.Draw(img)
    d.text((pad, 16), title, font=font(24), fill=INK)
    for i, fn in enumerate(frames):
        fr = Image.new('RGBA', (W, H)); fd = ImageDraw.Draw(fr); t, lab = fn(fd)
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        for z in ZONES: od.rectangle(z, fill=(220, 40, 40, 55))
        fr = Image.alpha_composite(fr, ov).convert('RGB').resize((fw, fh)); x = pad + i*(fw + pad)
        img.paste(fr, (x, head)); d.rectangle([x, head, x + fw, head + fh], outline=INK, width=2)
        d.text((x, head + fh + 8), t, font=font(18), fill=INK)
        words, line, y = lab.split(), '', head + fh + 32
        for w_ in words:
            if d.textlength(line + ' ' + w_, font=font(14, False)) > fw: d.text((x, y), line, font=font(14, False), fill=INK); y += 18; line = w_
            else: line = (line + ' ' + w_).strip()
        d.text((x, y), line, font=font(14, False), fill=INK)
    img.save(out)

if __name__ == '__main__':
    o = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    strip([f1, f2, f3, f4, f5, f6, f7], "Purpose: Unknown - storyboard v4 (1/2): 0-9 s", o / 'board-v4-1.png')
    strip([f7b, f8, f9, f10, f11, f12, f13], "Purpose: Unknown - storyboard v4 (2/2): 10-24 s + loop", o / 'board-v4-2.png')
