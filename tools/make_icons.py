#!/usr/bin/env python3
"""Draws the app icons into icons/. Run once: python3 tools/make_icons.py"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)
GREEN, DARK, WHITE, PALE = (88, 204, 2), (70, 163, 2), (255, 255, 255), (215, 255, 184)


def art(size, pad, rounded):
    S = 1024
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if rounded:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=220, fill=GREEN)
    else:
        d.rectangle([0, 0, S, S], fill=GREEN)
    k = (S - 2 * pad) / S
    def P(x, y):
        return (pad + x * k, pad + y * k)
    def R(x0, y0, x1, y1, r, fill):
        d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=r * k, fill=fill)
    # back card, middle card, front card
    R(300, 190, 800, 640, 60, PALE)
    R(250, 250, 760, 720, 60, (178, 240, 130))
    R(200, 320, 724, 830, 64, DARK)
    R(200, 300, 724, 810, 64, WHITE)
    # check mark on the front card
    pts = [P(330, 560), P(430, 660), P(610, 450)]
    d.line(pts, fill=GREEN, width=int(70 * k), joint="curve")
    for x, y in pts[::2]:
        r = 35 * k
        d.ellipse([x - r, y - r, x + r, y + r], fill=GREEN)
    return im.resize((size, size), Image.LANCZOS)


for name, size, pad, rounded in [
    ("icon-192.png", 192, 40, False), ("icon-512.png", 512, 40, False),
    ("icon-maskable-512.png", 512, 150, False), ("apple-touch-icon.png", 180, 60, False),
    ("favicon-32.png", 32, 0, True)]:
    im = art(size, pad, rounded)
    if not rounded:
        bg = Image.new("RGB", im.size, GREEN)
        bg.paste(im, mask=im.split()[3])
        im = bg
    im.save(os.path.join(OUT, name))
print("icons written")
