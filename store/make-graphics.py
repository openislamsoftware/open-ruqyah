#!/usr/bin/env python3
"""Store graphics for Open Ruqyah, from public/favicon.svg and the raw screenshots.

    python3 store/make-graphics.py

Makes store/play-icon-512.png, store/feature-graphic.png (1024x500), and copies
store/screenshots/raw/<platform>/*.png to store/screenshots/<platform>/, with a
caption band on the first one ("No ads. Ever."). Needs rsvg-convert and Pillow.
"""
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SVG = ROOT / 'public/favicon.svg'
GREEN = (31, 95, 74)
CREAM = (243, 230, 196)
FONTS = Path('/usr/share/fonts/noto')
SERIF = FONTS / 'NotoSerifDisplay-Medium.ttf'
SANS = FONTS / 'NotoSans-Regular.ttf'
BOLD = FONTS / 'NotoSerifDisplay-Bold.ttf'


def render_svg(size, square=False):
    svg = SVG.read_text()
    if square:
        svg = svg.replace(' rx="112"', '')
    out = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size)], input=svg.encode(), capture_output=True, check=True).stdout
    tmp = HERE / '.tmp-icon.png'
    tmp.write_bytes(out)
    img = Image.open(tmp).convert('RGBA')
    img.load()
    tmp.unlink()
    return img


def icon():
    render_svg(512, square=True).convert('RGB').save(HERE / 'play-icon-512.png')


def feature():
    W, H = 1024, 500
    img = Image.new('RGB', (W, H), GREEN)
    mark = render_svg(300)
    img.paste(mark, (90, 100), mark)
    d = ImageDraw.Draw(img)
    d.text((440, 135), 'Open Ruqyah', font=ImageFont.truetype(str(BOLD), 76), fill=CREAM)
    line = ImageFont.truetype(str(SANS), 30)
    d.text((444, 250), "Ruqyah from the Qur'an", font=line, fill=(255, 255, 255))
    d.text((444, 292), 'and the authentic Sunnah', font=line, fill=(255, 255, 255))
    d.text((444, 360), 'Free  ·  Offline  ·  With sources', font=ImageFont.truetype(str(SANS), 24), fill=CREAM)
    img.save(HERE / 'feature-graphic.png')


def caption(src, dst, line):
    shot = Image.open(src).convert('RGB')
    W, H = shot.size
    out = Image.new('RGB', (W, H), GREEN)
    band = int(H * 0.2)
    scale = (H - band - int(H * 0.03)) / H
    small = shot.resize((int(W * scale), int(H * scale)), Image.LANCZOS)
    r = int(W * 0.06)
    m = Image.new('L', small.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, small.size[0], small.size[1]), r, fill=255)
    out.paste(small, ((W - small.size[0]) // 2, band), m)
    d = ImageDraw.Draw(out)
    f1 = ImageFont.truetype(str(BOLD), int(W * 0.095))
    f2 = ImageFont.truetype(str(SANS), int(W * 0.042))
    for text, font, y, fill in (('No ads. Ever.', f1, band * 0.22, CREAM), (line, f2, band * 0.66, (255, 255, 255))):
        w = d.textlength(text, font=font)
        d.text(((W - w) / 2, y), text, font=font, fill=fill)
    out.save(dst)


def screenshots():
    for plat in ('android', 'ios'):
        raw = HERE / 'screenshots/raw' / plat
        files = sorted(raw.glob('*.png'))
        for i, f in enumerate(files):
            dst = HERE / 'screenshots' / plat / f.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            if i == 0:
                caption(f, dst, 'Free, offline and open source')
            else:
                shutil.copy(f, dst)


if __name__ == '__main__':
    icon()
    feature()
    screenshots()
    print('Store graphics made.')
