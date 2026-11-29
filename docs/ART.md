# Artwork

Everything painted in Dhyan was generated with ChatGPT image generation in one chat, so the style stays the same, then prepared with `tools/cut_art.py`.

## Files in `/art`

| File | What it is | Size on screen |
| --- | --- | --- |
| `day.webp`, `night.webp` | The same empty meadow by day and by night, 720 x 1280 | full scene |
| `neem.webp`, `gulmohar.webp`, `amaltas.webp`, `banyan.webp` | The four kinds of grown tree | `T0 * kind.h * sizeByMin * stage` |
| `sprout.webp`, `sapling.webp`, `young.webp` | The young plant every tree starts as | same formula |
| `dog_sit`, `dog_sleep`, `dog_walk1`, `dog_walk2` | The dog, facing left. Flipped in code to face right | 236 to 275 wide at the front |

## The numbers that tie code to paintings

The code places everything using positions measured on the paintings (941 x 1672 originals). These are the constants at the top of section 3 in `index.html`:

```
HORIZON   = 590     where the meadow meets the hills
FIELD_TOP = 650     the band a tree may be planted in
FIELD_BOT = 1395
NEAR      = 1450    ground line where things are drawn at full size
HERO      = 560, 1432   where the tree of the running session grows
PATH      = [...]   centre of the footpath, so trees are kept off it
```

If a meadow painting is replaced, the horizon and the footpath must sit in the same places, or these numbers must be measured again. Both paintings must share one composition, because they are cross-faded.

## Adding a kind of tree

1. Generate a tree on a transparent background in the same style, complete from the base of the trunk to the top, on a small tuft of grass.
2. Add it to the trees sheet (or cut it by hand) and save it as `art/<name>.webp`, about 700 px on its longest side.
3. Add a line to `KINDS` in `index.html`: `{n:'Name', a:'<name>', h:<relative height, about 0.9 to 1>}`.
4. Add `<name>` to `ART_NAMES` in `index.html` and to `ART` in `sw.js`, and bump `CACHE`.

Leaf and petal particles need no extra art. They are clipped from the tree's own crown.

## How it was generated

1. The meadow by day: a 9:16 gouache painting of a wide empty clearing with a footpath, hills and sky. The meadow itself had to be empty.
2. In the same chat: "repaint this same empty meadow at night, no stars and no moon". Stars and moon are drawn by code.
3. A 2 x 2 sheet of four grown trees on a transparent background: Neem, Gulmohar, Amaltas, Banyan.
4. A row of three young plants on a transparent background: sprout, sapling, young tree, each in a mound of soil.
5. A 2 x 2 sheet of the white dog in four poses, all facing left, transparent background.

## Rebuilding `/art`

```
python3 tools/cut_art.py path/to/originals art
```

The script header lists the five files it expects and the order of the pieces in each sheet.
