import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out = sys.argv[1], sys.argv[2]
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
im = Image.open(src).convert("RGB")
# punch in on the squirrel face (feeder centre), keep 9:16
W, H = im.size
z = 1.18
cw, ch = int(W / z), int(H / z)
cx, cy = W // 2 + 10, int(H * 0.40)
x0 = max(0, min(W - cw, cx - cw // 2)); y0 = max(0, min(H - ch, cy - ch // 2))
im = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS)
d = ImageDraw.Draw(im)
def text(y, s, size, fill, stroke=14, rot=0):
    f = ImageFont.truetype(F, size)
    l, t, r, b = d.textbbox((0, 0), s, font=f, stroke_width=stroke)
    layer = Image.new("RGBA", (r - l + 40, b - t + 40), (0, 0, 0, 0))
    ImageDraw.Draw(layer).text((20 - l, 20 - t), s, font=f, fill=fill, stroke_width=stroke, stroke_fill="black")
    sh = Image.new("RGBA", layer.size, (0, 0, 0, 0)); sh.putalpha(layer.getchannel("A").point(lambda a: a * 0.6))
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    if rot: layer = layer.rotate(rot, expand=True, resample=Image.BICUBIC); sh = sh.rotate(rot, expand=True, resample=Image.BICUBIC)
    x = (W - layer.width) // 2
    im.paste(sh, (x + 8, y + 12), sh); im.paste(layer, (x, y), layer)
# top: the claim
top = Image.new("RGBA", (W, 210), (15, 15, 15, 210)); im.paste(top, (0, 120), top)
text(140, '"SQUIRREL-PROOF"', 96, "white", 10)
# red X stamp feel: bottom punchline over the old caption area
band = Image.new("RGBA", (W, 400), (215, 30, 30, 255))
im.paste(band, (0, 1250), band)
text(1268, "SQUIRREL", 140, (255, 222, 40), 12, rot=-3)
text(1428, "WINS", 140, "white", 12, rot=-3)
im.save(out, quality=95)
