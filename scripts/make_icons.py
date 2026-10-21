# Draws the Awaaz Pay icon (speech bubble with rupee sign and sound waves) and the splash images.
from PIL import Image, ImageDraw, ImageFont
import glob, os
BLUE = (37, 99, 235); WHITE = (255, 255, 255); YELLOW = (254, 240, 138)
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
RES = 'android/app/src/main/res'

def glyph(size, transparent=True, scale=1.0):
    """Foreground artwork on a size x size canvas, content kept inside the adaptive-icon safe zone."""
    S = 1024
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0) if transparent else BLUE + (255,))
    d = ImageDraw.Draw(im)
    k = scale
    cx, cy = S / 2, S / 2
    # speech bubble
    bw, bh = 470 * k, 380 * k
    x0, y0 = cx - bw / 2 - 60 * k, cy - bh / 2 - 30 * k
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=110 * k, fill=WHITE)
    d.polygon([(x0 + 90 * k, y0 + bh - 10 * k), (x0 + 60 * k, y0 + bh + 110 * k), (x0 + 200 * k, y0 + bh - 10 * k)], fill=WHITE)
    # rupee sign
    f = ImageFont.truetype(FONT, int(300 * k))
    d.text((x0 + bw / 2, y0 + bh / 2 + 6 * k), '₹', font=f, fill=BLUE, anchor='mm')
    # sound waves
    wx, wy = x0 + bw + 40 * k, y0 + bh / 2
    for i, r in enumerate((70, 140)):
        rr = r * k
        d.arc([wx - rr, wy - rr, wx + rr, wy + rr], start=-50, end=50, fill=YELLOW if i == 0 else WHITE, width=int(44 * k))
    return im.resize((size, size), Image.LANCZOS)

def square_icon(size, round_=False):
    base = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    m = Image.new('L', (1024, 1024), 0); md = ImageDraw.Draw(m)
    if round_: md.ellipse([0, 0, 1023, 1023], fill=255)
    else: md.rounded_rectangle([0, 0, 1023, 1023], radius=220, fill=255)
    bg = Image.new('RGBA', (1024, 1024), BLUE + (255,))
    base.paste(bg, (0, 0), m)
    base.alpha_composite(glyph(1024, scale=0.95))
    return base.resize((size, size), Image.LANCZOS)

for f in glob.glob(f'{RES}/mipmap-*/ic_launcher_foreground.png'):
    n = Image.open(f).size[0]; glyph(n, scale=0.85).save(f)
for f in glob.glob(f'{RES}/mipmap-*/ic_launcher.png'):
    n = Image.open(f).size[0]; square_icon(n).save(f)
for f in glob.glob(f'{RES}/mipmap-*/ic_launcher_round.png'):
    n = Image.open(f).size[0]; square_icon(n, True).save(f)
for f in glob.glob(f'{RES}/drawable*/splash.png'):
    w, h = Image.open(f).size
    im = Image.new('RGB', (w, h), BLUE); s = int(min(w, h) * 0.42)
    g = glyph(s, scale=0.95); im.paste(g, ((w - s) // 2, int(h / 2 - s * 0.62)), g)
    fnt = ImageFont.truetype(FONT, max(18, int(min(w, h) * 0.07)))
    ImageDraw.Draw(im).text((w / 2, h / 2 + s * 0.5), 'Awaaz Pay', font=fnt, fill=WHITE, anchor='mm')
    im.save(f)
square_icon(512).save('assets/icon-512.png')
print('icons done')
