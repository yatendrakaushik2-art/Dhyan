"""Prepare the artwork for Dhyan.

Usage:  python3 tools/cut_art.py <folder with the originals> art

The originals folder must hold five PNG files from the image generator:
  day.png, night.png   the two 9:16 paintings of the empty meadow
  trees.png            2 x 2 sheet of grown trees on a transparent background
                       (order: neem, gulmohar, amaltas, banyan)
  plants.png           one row of three young plants on a transparent background
                       (order: sprout, sapling, young)
  dog.png              2 x 2 sheet of dog poses on a transparent background
                       (order: sit, sleep, walk 1, walk 2)

The paintings are shrunk to 720 x 1280 WebP. Each sheet is split into separate
pieces: every connected patch of non-transparent pixels is given to the grid
cell its centre falls in, so pieces that reach across a cell line stay whole.
Each piece is then trimmed, shrunk and saved as WebP with alpha.
Needs Pillow, numpy and scipy.
"""
import sys, os, json
from PIL import Image
import numpy as np
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

for n in ['day', 'night']:
    Image.open(f'{src}/{n}.png').convert('RGB').resize((720, 1280), Image.LANCZOS).save(f'{out}/{n}.webp', quality=84, method=6)

def cut(name, cols, rows, names, maxdim):
    im = Image.open(f'{src}/{name}.png').convert('RGBA')
    arr = np.array(im)
    mask = arr[..., 3] > 40
    lab, k = ndi.label(mask)
    cents = ndi.center_of_mass(mask, lab, range(1, k + 1))
    cw, ch = im.width / cols, im.height / rows
    cell_of = np.zeros(k + 1, dtype=int) - 1
    for i, (cy, cx) in enumerate(cents):
        cell_of[i + 1] = int(cy // ch) * cols + int(cx // cw)
    cells = cell_of[lab]                      # per pixel: which grid cell owns it (-1 = empty)
    meta = {}
    for idx, nm in enumerate(names):
        m = cells == idx
        ys, xs = np.where(m)
        c = arr[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        c[..., 3] = np.where(m[ys.min():ys.max() + 1, xs.min():xs.max() + 1], c[..., 3], 0)
        s = Image.fromarray(c)
        w, h = s.size
        f = min(1, maxdim / max(w, h))
        s = s.resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)
        s.save(f'{out}/{nm}.webp', quality=90, method=6)
        meta[nm] = [s.width, s.height]
    return meta

m = cut('trees', 2, 2, ['neem', 'gulmohar', 'amaltas', 'banyan'], 700)
m.update(cut('plants', 3, 1, ['sprout', 'sapling', 'young'], 560))
m.update(cut('dog', 2, 2, ['dog_sit', 'dog_sleep', 'dog_walk1', 'dog_walk2'], 320))
print(json.dumps(m))
