#!/usr/bin/env python3
"""Turn a Gemini token sheet into the game's six token sprites.

The sheet: 4 tokens side by side (red, green, blue, yellow, in that order, left to right) on a
solid magenta (#FF00FF) background, identical apart from the body colour. A 3D die may sit
below them (saved as die_cut.png for hand fixes, e.g. its pips).

  python3 tools/sprites/clean_tokens.py sheet.png out_dir/

Writes token_{red,green,blue,yellow,orange,purple}.webp (156x220, standing 8 px above the bottom
like the other sets) and die_cut.png. Orange is made from yellow and purple from blue, changing
only the body: the pixels where the four colours differ.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
import matplotlib.colors as mc

W, H, FOOT, TOP = 156, 220, 8, 6


def key_magenta(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = np.minimum(R, B) - G  # how magenta a pixel is
    a = np.clip((150 - m) / 90, 0, 1)
    a[(R > 235) & (G > 235) & (B > 235)] = 0  # white divider lines
    bg = np.median(rgb[a == 0], axis=0) if (a == 0).any() else np.array([255, 0, 255.0])
    k = np.clip(a, 1e-3, 1)[..., None]
    fg = np.clip((rgb - (1 - k) * bg) / k, 0, 255)  # take the magenta back out of soft edges
    return fg, a


def objects(a):
    lab, n = ndimage.label(a > 0.5)
    sizes = ndimage.sum(a > 0.5, lab, range(1, n + 1))
    ids = [i + 1 for i, s in enumerate(sizes) if s > 2000]
    boxes = {i: ndimage.find_objects((lab == i).astype(int))[0] for i in ids}
    ids.sort(key=lambda i: (boxes[i][0].start // 200, boxes[i][1].start))
    return lab, ids


def cut(fg, a, lab, i, pad=2):
    ys, xs = np.where(lab == i)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad + 1, max(0, xs.min() - pad), xs.max() + pad + 1
    keep = ndimage.binary_dilation(lab[y0:y1, x0:x1] == i, iterations=3)
    return np.dstack([fg[y0:y1, x0:x1], a[y0:y1, x0:x1] * keep * 255]).astype(np.uint8)


def main(sheet, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    fg, a = key_magenta(np.array(Image.open(sheet).convert('RGB')).astype(float))
    lab, ids = objects(a)
    if len(ids) < 4:
        sys.exit(f'found {len(ids)} objects, need the 4 tokens')
    toks = [cut(fg, a, lab, i) for i in ids[:4]]
    if len(ids) > 4:
        Image.fromarray(cut(fg, a, lab, ids[4]), 'RGBA').save(out / 'die_cut.png')
    h = max(t.shape[0] for t in toks)
    w = max(t.shape[1] for t in toks)
    padded = []
    for t in toks:  # same size, standing on the same line
        o = np.zeros((h, w, 4), np.uint8)
        x = (w - t.shape[1]) // 2
        o[h - t.shape[0]:, x:x + t.shape[1]] = t
        padded.append(o.astype(float))
    red, green, blue, yellow = padded
    diff = np.abs(red[..., :3] - green[..., :3]).sum(-1) + np.abs(blue[..., :3] - yellow[..., :3]).sum(-1)
    body = ndimage.binary_closing(ndimage.binary_opening((diff > 90) & (red[..., 3] > 40)), iterations=2)
    soft = ndimage.gaussian_filter(body.astype(float), 0.8)[..., None]

    def recolour(t, deg, sat=1.0, val=1.0):
        rgb = t[..., :3] / 255
        hsv = mc.rgb_to_hsv(rgb)
        hsv[..., 0] = (hsv[..., 0] + deg / 360) % 1
        hsv[..., 1] = np.clip(hsv[..., 1] * sat, 0, 1)
        hsv[..., 2] = np.clip(hsv[..., 2] * val, 0, 1)
        return np.dstack([(rgb * (1 - soft) + mc.hsv_to_rgb(hsv) * soft) * 255, t[..., 3]])

    sets = {'red': red, 'green': green, 'blue': blue, 'yellow': yellow,
            'orange': recolour(yellow, -17, 1.12), 'purple': recolour(blue, 52, 0.95)}
    for name, t in sets.items():
        im = Image.fromarray(t.astype(np.uint8), 'RGBA')
        s = min((H - FOOT - TOP) / im.height, (W - 8) / im.width)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        c.alpha_composite(im, ((W - im.width) // 2, H - FOOT - im.height))
        c.save(out / f'token_{name}.webp', 'WEBP', quality=92, method=6)
    print(f'wrote 6 tokens to {out}' + (' and die_cut.png' if len(ids) > 4 else ''))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
