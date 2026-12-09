#!/usr/bin/env python3
"""Storyboard boards for a 9:16 Short, rendered BEFORE any production estimate (priority.md §6, gates.md §8-9).

python3 storyboard.py board.json out.png   -> PNG strip of frames + JSON {warnings, errors}; exit 1 if any error

board.json:
{"title": "Sun Still Up - opening A",
 "frames": [{"t": "0.0 s", "label": "frame 0: bush tiptoes past glowing eyes",
             "bg": "#f2e3bf", "horizon": 900,
             "elements": [{"name": "bush with feet", "shape": "ellipse", "x": 300, "y": 1100, "w": 420, "h": 360,
                           "color": "#5e8c4a", "key": true},
                          {"name": "Bru eyes", "shape": "rect", "x": 760, "y": 700, "w": 180, "h": 80, "color": "#1d140e"},
                          {"name": "caption", "shape": "text", "x": 120, "y": 260, "w": 840, "h": 140, "text": "SUN STILL UP"}],
             "sound": "0.0 tiptoe tick; Bru silent", "camera": "WS static"}]}

Coordinates are in the real 1080x1920 frame. Element shapes: rect, ellipse, text (text needs "text").
Checks (approximate Shorts overlay, unverified against the live app, so check one exported frame on a phone):
  - error: a "key" element mostly (> 25%) under the right-hand action column or the bottom title band, or < 20% of frame height
  - error: a "key" element more than half outside the frame (set "crop": true when the crop is intended)
  - warning: any other element under a UI zone; text under 60 px tall (unreadable on a 6-inch phone)
The PNG draws the zones in translucent red so a reviewer sees them.
"""
import sys, json
from PIL import Image, ImageDraw, ImageFont

W, H, SCALE = 1080, 1920, 0.4
ZONES = {'right action column': (930, 640, 1080, 1700), 'bottom title band': (0, 1560, 1080, 1920), 'top bar': (0, 0, 1080, 110)}

def overlap(a, b):
    x0, y0, x1, y1 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    return max(0, x1 - x0) * max(0, y1 - y0)

def check(board):
    E, Wn = [], []
    for i, f in enumerate(board.get('frames', [])):
        tag = f'frame {i} ({f.get("t", "?")})'
        for el in f.get('elements', []):
            box = (el['x'], el['y'], el['x'] + el['w'], el['y'] + el['h'])
            area = max(1, el['w'] * el['h'])
            inside = overlap(box, (0, 0, W, H)) / area
            for zn, z in ZONES.items():
                frac = overlap(box, z) / area
                if frac > 0.25 and el.get('key'): E.append(f'{tag}: key element "{el["name"]}" {frac:.0%} under the {zn}')
                elif frac > 0.05: Wn.append(f'{tag}: "{el["name"]}" {frac:.0%} under the {zn}')
            if el.get('key') and inside < 0.5 and not el.get('crop'): E.append(f'{tag}: key element "{el["name"]}" is {1 - inside:.0%} outside the frame (set "crop": true if intended)')
            if el.get('key') and el['h'] / H < 0.2: E.append(f'{tag}: key element "{el["name"]}" is {el["h"] / H:.0%} of frame height (< 20%: too small on a phone)')
            if el.get('shape') == 'text' and el['h'] < 60: Wn.append(f'{tag}: text "{el.get("text")}" is {el["h"]} px tall (< 60 px reads badly on a phone)')
    return dict(errors=E, warnings=Wn)

def render(board, out):
    frames = board.get('frames', [])
    fw, fh, pad, head = int(W * SCALE), int(H * SCALE), 24, 70
    img = Image.new('RGB', (pad + len(frames) * (fw + pad), head + fh + 150), '#ffffff')
    d = ImageDraw.Draw(img)
    try: font = ImageFont.truetype('DejaVuSans.ttf', 16); big = ImageFont.truetype('DejaVuSans-Bold.ttf', 22)
    except OSError: font = big = ImageFont.load_default()
    d.text((pad, 20), board.get('title', 'storyboard'), fill='#1d140e', font=big)
    for i, f in enumerate(frames):
        ox = pad + i * (fw + pad)
        fr = Image.new('RGBA', (W, H), f.get('bg', '#f2e3bf'))
        fd = ImageDraw.Draw(fr)
        if f.get('horizon'): fd.line([(0, f['horizon']), (W, f['horizon'])], fill='#1d140e', width=6)
        for el in f.get('elements', []):
            box = [el['x'], el['y'], el['x'] + el['w'], el['y'] + el['h']]
            col = el.get('color', '#c79c62')
            if el.get('shape') == 'ellipse': fd.ellipse(box, fill=col, outline='#1d140e', width=8)
            elif el.get('shape') == 'text':
                try: tf = ImageFont.truetype('DejaVuSans-Bold.ttf', max(20, int(el['h'] * 0.7)))
                except OSError: tf = ImageFont.load_default()
                fd.text((el['x'], el['y']), el.get('text', ''), fill=col if col != '#c79c62' else '#1d140e', font=tf, stroke_width=4, stroke_fill='#f2e3bf')
            else: fd.rectangle(box, fill=col, outline='#1d140e', width=8)
            if el.get('shape') != 'text':
                try: lf = ImageFont.truetype('DejaVuSans.ttf', 36)
                except OSError: lf = ImageFont.load_default()
                fd.text((el['x'] + 12, el['y'] + 12), el['name'], fill='#ffffff', font=lf, stroke_width=3, stroke_fill='#1d140e')
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        for z in ZONES.values(): od.rectangle(z, fill=(220, 40, 40, 70))
        fr = Image.alpha_composite(fr, ov).convert('RGB').resize((fw, fh))
        img.paste(fr, (ox, head)); d.rectangle([ox, head, ox + fw, head + fh], outline='#1d140e', width=2)
        y = head + fh + 8
        for line in (f'{f.get("t", "")}  {f.get("label", "")}', f'cam: {f.get("camera", "-")}', f'sound: {f.get("sound", "-")}'):
            d.text((ox, y), line[:48], fill='#1d140e', font=font); y += 22
    img.save(out)

if __name__ == '__main__':
    b = json.load(open(sys.argv[1])); r = check(b)
    if len(sys.argv) > 2: render(b, sys.argv[2])
    print(json.dumps(r, indent=1)); sys.exit(1 if r['errors'] else 0)
