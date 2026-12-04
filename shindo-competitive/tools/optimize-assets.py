#!/usr/bin/env python3
"""Optimise region artwork for the web.
Usage: python3 tools/optimize-assets.py [--src assets/_source] [--out assets/regions]
Reads SA|NA|EU|AS|AF|OC.(jpg|jpeg|png|webp) from --src and writes <ID>-800.webp and <ID>-1600.webp (quality 80, EXIF stripped) to --out.
Requires Pillow (pip install pillow). Originals stay in --src (keep them out of the published site)."""
import argparse, os, sys
from PIL import Image, ImageOps
ap = argparse.ArgumentParser(); ap.add_argument('--src', default='assets/_source'); ap.add_argument('--out', default='assets/regions'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); done = 0
for rid in ('SA', 'NA', 'EU', 'AS', 'AF', 'OC'):
    f = next((os.path.join(a.src, rid + e) for e in ('.jpg', '.jpeg', '.png', '.webp') if os.path.exists(os.path.join(a.src, rid + e))), None)
    if not f: print('skip ' + rid + ' (no source file)'); continue
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    for w in (800, 1600):
        t = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        o = os.path.join(a.out, '%s-%d.webp' % (rid, w)); t.save(o, 'WEBP', quality=80, method=6); print('%s  %dx%d  %d KB' % (o, t.width, t.height, os.path.getsize(o) // 1024))
    done += 1
print('done: %d region(s)' % done); sys.exit(0)
