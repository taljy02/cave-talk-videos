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

# ---------------------------------------------------------------- frames
def f1(d):  # 0.0 s ECU: fist with charcoal cuts BR through Tok's wet mammoth; Tok's arm + brush bottom-left
    d.rectangle([0, 0, W, H], fill=WALL); mammoth(d, 170, 420, 560)
    d.line([(560, 1240), (720, 1120)], fill=OCH, width=14); d.line([(700, 1135), (705, 1290)], fill=OCH, width=10)  # wet stroke + drip
    d.polygon([(300, 1920), (470, 1920), (600, 1330), (500, 1290)], fill=SKIN, outline=INK)  # Tok's forearm from the bottom edge
    palm(d, 560, 1300, 230, SKIN, rot=60, fist=True); d.line([(600, 1280), (720, 1130)], fill='#7a4b2a', width=22)  # Tok's brush
    d.text((150, 760), 'BR', font=font(300), fill=CHAR)
    d.line([(-60, 760), (140, 980)], fill=SKIN, width=200)  # Bru's wrist entering from x<0
    palm(d, 230, 980, 575, SKIN, rot=-35, fist=True); d.line([(330, 820), (470, 650)], fill=CHAR, width=40)  # charcoal in the fist
    return '0.0 s', "ECU low: Bru's fist (2.5x) cuts 'BR' through Tok's wet mammoth; Tok's brush + drip"

def f2(d):  # 1.3 s staggered MS
    d.rectangle([0, 0, W, H], fill=WALL)
    face(d, 690, 380, 120, 'smug'); body(d, 690, 500, 700, arms=[(560, 700, 600, 860), (820, 700, 800, 860)])
    d.rectangle([510, 820, 870, 1080], fill=CREAM, outline=INK, width=10); mammoth(d, 560, 880, 160, lw=6); d.text((700, 960), 'BRU', font=font(70), fill=CHAR)
    palm(d, 840, 1000, 200, SKIN, rot=10)
    face(d, 210, 640, 85, 'neutral', fill=CREAM); body(d, 210, 725, 500, fill=CREAM)
    face(d, 260, 1180, 130, 'o'); d.rounded_rectangle([140, 1310, 380, 1560], radius=40, fill=TAN, outline=INK, width=12)
    caption(d, 'MINE.', 160)
    return '1.3 s', "snap-zoom out: Bru presents (face above slab), Ona 'Mm.', Tok gapes (foreground)"

def f3(d):  # 4.0 s Tok 3/4 from behind, painting held behind his back; mitt reaches over his shoulder and signs it
    d.rectangle([0, 0, W, H], fill=WALL)
    d.ellipse([330, 330, 590, 590], fill=SKIN, outline=INK, width=12); d.ellipse([340, 420, 380, 470], fill=SKIN, outline=INK, width=6)
    d.rounded_rectangle([300, 590, 640, 1120], radius=60, fill=TAN, outline=INK, width=12)
    d.rectangle([280, 860, 680, 1110], fill=CREAM, outline=INK, width=10); mammoth(d, 310, 910, 160, lw=6)
    d.line([(300, 990), (250, 920)], fill=SKIN, width=40); d.line([(640, 990), (700, 920)], fill=SKIN, width=40)
    d.text((450, 940), 'BRU', font=font(110), fill=CHAR)
    d.line([(900, 380), (720, 840)], fill=SKIN, width=120); palm(d, 690, 900, 330, SKIN, rot=-25, fist=True)
    d.line([(640, 860), (590, 960)], fill=CHAR, width=26)
    return '4.0 s', "15 deg tilt, Tok 3/4 from behind hides the painting behind his back - Bru's mitt reaches over his shoulder and signs it"

def f4(d):  # 5.0 s night: firelit face behind raised palm
    d.rectangle([0, 0, W, H], fill=NIGHT); d.ellipse([700, 1250, 980, 1560], fill=OCH)
    face(d, 470, 900, 230, 'neutral', fill='#e0a060', look=0.3)
    palm(d, 560, 620, 330, '#e0a060', rot=0)
    return '5.0 s', "night CU: Tok looks from his palm to the wall (firelight)"

def f5(d):  # 6.0 s profile: palm flat on the wall, bone pipe, mist cone aside
    d.rectangle([0, 0, W, H], fill=NIGHT); d.rectangle([700, 150, 940, 1550], fill=WALL)
    d.polygon([(600, 760), (700, 640), (700, 880)], fill=RED)
    face(d, 330, 760, 170, 'o', fill='#e0a060'); d.line([(470, 770), (600, 760)], fill=CREAM, width=26)
    d.line([(420, 930), (650, 900)], fill='#e0a060', width=70); palm(d, 690, 900, 230, '#e0a060', rot=90)
    return '6.0 s', "profile: palm flat on wall, bone pipe 'pff', red mist cone beside the hand"

def f6(d):  # 7.5 s lift: crisp negative stencil + 'TOK.'
    d.rectangle([0, 0, W, H], fill=NIGHT); d.rectangle([90, 250, 930, 1400], fill=WALL)
    negative_stencil(d, 510, 800, 420)
    caption(d, 'TOK.', 1410, col=CREAM)
    return '7.5 s', "hand lifts: a crisp small negative stencil. Whisper: 'Tok.'"

def f7(d):  # 9.0-11 s morning: Ona 'Whose?' / Bru 'Mine.'
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 520, 520, 300)
    face(d, 230, 1000, 95, 'neutral', fill=CREAM); body(d, 230, 1095, 450, fill=CREAM, arms=[(280, 1200, 420, 700)])
    face(d, 760, 960, 120, 'smug'); body(d, 760, 1080, 520)
    d.text((110, 840), 'WHOSE?', font=font(64), fill=INK); d.text((640, 790), 'MINE.', font=font(64), fill=INK)
    return '9.0-11 s', "morning: Ona points 'Whose?' (9 s) - Bru 'Mine.' (10.5 s)"

def f8(d):  # 12 s overhead: mitt slapped, lifted like a lid; small stencil peeks out
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 540, 1150, 380)
    palm(d, 540, 560, 950, SKIN, rot=0)
    d.polygon([(200, 900), (880, 900), (840, 960), (240, 960)], fill='#00000033')
    return '12 s', "overhead: Bru's mitt (2.5x) lifts 30% like a lid - the small stencil peeks out"

def f9(d):  # 15 s insert: Tok's palm on the stencil, red rim around every finger
    d.rectangle([0, 0, W, H], fill=WALL); negative_stencil(d, 540, 900, 520)
    palm(d, 540, 935, 490, SKIN, rot=0)
    return '15 s', "insert: Tok's palm fits - a thin red rim around every finger (hold 12 frames)"

def f10(d):  # 16.5 s WS: Ona raises Tok's arm; haunch slides to him
    d.rectangle([0, 0, W, H], fill=WALL)
    face(d, 300, 760, 100, 'smile', fill=CREAM); body(d, 300, 860, 560, fill=CREAM, arms=[(360, 960, 470, 560)])
    face(d, 560, 820, 110, 'smile'); body(d, 560, 930, 560, arms=[(520, 1000, 480, 520)])
    palm(d, 480, 470, 140, SKIN)
    d.ellipse([560, 1330, 860, 1520], fill='#a8452a', outline=INK, width=10); d.line([(820, 1425), (930, 1400)], fill=CREAM, width=34)
    d.ellipse([905, 1380, 950, 1420], fill=CREAM); d.line([(880, 1460), (780, 1460)], fill=INK, width=6)  # haunch sliding toward Tok
    return '16.5 s', "WS: Ona raises Tok's arm to the tribe; haunch slides to him"

def f11(d):  # 18 s MCU Bru deadpan, looking at his own mitt
    d.rectangle([0, 0, W, H], fill=WALL)
    face(d, 420, 760, 260, 'neutral', look=0.35); palm(d, 760, 620, 520, SKIN, rot=15)
    caption(d, 'MINE WAS', 1180, sz=96); caption(d, 'BIGGER.', 1300, sz=96)
    return '18 s', "MCU: Bru studies his own mitt: 'Mine was bigger.'"

def f12(d):  # 20-24 s museum: small negative stencil + hand-shaped charcoal smear (2.5x) + faded BRU + label
    d.rectangle([0, 0, W, H], fill=MUS); d.rectangle([80, 220, 860, 1180], fill=WALL)
    negative_stencil(d, 260, 760, 260)
    palm(d, 560, 720, 520, '#8f857a', outline='#8f857a', lw=2, rot=-12); d.text((470, 1030), 'BRU', font=font(90), fill='#8f857a')
    d.rectangle([90, 1230, 850, 1520], fill=CREAM, outline=INK, width=6)
    for i, t in enumerate(('Hand stencil.', 'Very old.', 'Purpose: ?')): d.text((130, 1250 + i*88), t, font=font(76), fill=INK)
    return '20-24 s', "museum: small negative stencil, faded BRU smear; label; VO 'Purpose: known.' 22.5 s"

def f13(d):  # 24-25 s guard's hand (cuff + marker) at frame-0 position -> match cut
    d.rectangle([0, 0, W, H], fill=MUS); d.rectangle([90, 1230, 850, 1520], fill=CREAM, outline=INK, width=6)
    d.text((130, 1338), 'Purpose: ?', font=font(76), fill=INK)
    d.line([(-60, 760), (140, 980)], fill='#2f3e5c', width=220)  # uniform sleeve
    palm(d, 230, 980, 575, '#e0c9a6', rot=-35, fist=True); d.line([(330, 820), (470, 650)], fill='#1f4fbf', width=40)  # marker
    return '24-25 s', "guard's hand (navy cuff, marker) at the frame-0 fist position -> match cut to frame 0"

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
    strip([f1, f2, f3, f4, f5, f6, f7], "Purpose: Unknown - storyboard v3 (1/2): 0-11 s", o / 'board-v3-1.png')
    strip([f8, f9, f10, f11, f12, f13], "Purpose: Unknown - storyboard v3 (2/2): 12-25 s + loop", o / 'board-v3-2.png')
