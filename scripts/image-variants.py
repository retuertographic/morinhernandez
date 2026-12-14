#!/usr/bin/env python3
"""Crea variantes WebP más estrechas (480 y 800 px) junto a cada imagen de public/wp-content/uploads.

foto.webp (1200 px) → foto-480w.webp, foto-800w.webp. src/lib/images.ts las usa en srcset
para que el móvil no descargue la imagen grande. Uso: python3 -I scripts/image-variants.py
"""
import json
import os

from PIL import Image  # pip install pillow

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WIDTHS = (480, 800)
sizes = json.load(open(os.path.join(ROOT, "src", "data", "image-sizes.json")))
n = 0
for rel, (w, h) in sizes.items():
    src = os.path.join(ROOT, "public", rel.lstrip("/"))
    if not os.path.exists(src):
        continue
    im = None
    for vw in WIDTHS:
        if vw >= w * 0.9:
            continue
        dest = src[: -len(".webp")] + f"-{vw}w.webp"
        if os.path.exists(dest):
            continue
        im = im or Image.open(src)
        im.resize((vw, round(h * vw / w)), Image.LANCZOS).save(dest, "WEBP", quality=74, method=6)
        n += 1
print(f"{n} variantes creadas")
