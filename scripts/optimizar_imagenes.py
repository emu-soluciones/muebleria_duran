#!/usr/bin/env python3
"""Optimiza las fotos de Durán a WebP (thumb + full) y genera manifiesto JSON."""
import os, json
from PIL import Image, ImageOps

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, 'media/galeria/fotos_portafolio')
OUT = os.path.join(BASE, 'public/img/galeria')
THUMB_W = 640
FULL_MAX = 1600

manifest = {}
tot_src = tot_thumb = tot_full = 0

for cat in sorted(os.listdir(SRC)):
    cdir = os.path.join(SRC, cat)
    if not os.path.isdir(cdir):
        continue
    os.makedirs(os.path.join(OUT, cat), exist_ok=True)
    items = []
    for f in sorted(os.listdir(cdir)):
        if not f.lower().endswith('.jpg'):
            continue
        p = os.path.join(cdir, f)
        tot_src += os.path.getsize(p)
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        w, h = im.size
        stem = os.path.splitext(f)[0]

        # full: limitar lado mayor a FULL_MAX
        scale = min(1.0, FULL_MAX / max(w, h))
        full = im.resize((round(w*scale), round(h*scale)), Image.LANCZOS) if scale < 1 else im
        fp = os.path.join(OUT, cat, stem + '.webp')
        full.save(fp, 'WEBP', quality=82, method=6)
        tot_full += os.path.getsize(fp)

        # thumb: ancho fijo THUMB_W
        ts = THUMB_W / w
        thumb = im.resize((THUMB_W, round(h*ts)), Image.LANCZOS) if ts < 1 else im
        tp = os.path.join(OUT, cat, stem + '_thumb.webp')
        thumb.save(tp, 'WEBP', quality=78, method=6)
        tot_thumb += os.path.getsize(tp)

        items.append({'n': stem, 'w': thumb.size[0], 'h': thumb.size[1]})
    manifest[cat] = items

with open(os.path.join(BASE, 'public/js/gallery-data.js'), 'w') as f:
    f.write('const GALLERY_DATA = ' + json.dumps(manifest, ensure_ascii=False) + ';\n')

print(f'src: {tot_src/1e6:.1f} MB  thumbs: {tot_thumb/1e6:.2f} MB  full: {tot_full/1e6:.2f} MB')
for c, its in manifest.items():
    print(c, len(its))
