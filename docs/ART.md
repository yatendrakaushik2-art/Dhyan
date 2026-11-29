# Artwork

Everything painted in Dhyan was generated with ChatGPT image generation in one chat, so the style stays the same, then prepared with `tools/cut_art.py`.

## Files in `/art`

| File | What it is | Drawn at (painting px, scale 1) |
| --- | --- | --- |
| `morn.webp`, `eve.webp`, `night.webp` | The same empty ghat at three times of day, 720 x 1280 | full scene |
| `diya.webp` | Clay lamp, no flame | 84 wide |
| `bowl.webp` | Brass bowl lamp, no flame | 98 wide |
| `tall.webp` | Tall brass lamp, no flame | 84 wide |
| `flame.webp` | One flame, added to every lamp by code | 44 to 54 high |
| `ring.webp` | Marigold ring for a steady session | 150 to 172 wide |
| `float.webp` | Leaf boat lamp for the river | 60 to 70 wide |
| `lantern.webp` | Sky lantern for a goal day | 46 to 62 wide |
| `boat.webp` | Rowing boat that crosses now and then | 250 wide |
| `lotus.webp` | Drifting lotus | 50 wide |
| `dog_sit`, `dog_sleep`, `dog_walk1`, `dog_walk2` | The dog, facing left | 236 to 275 wide |

## The one rule that matters

The code places everything using fixed positions measured on the paintings (941 x 1672 originals). These are the constants at the top of section 3 in `index.html`:

```
WATER_FAR  = 690     far edge of the river
WATER_NEAR = 1058    near edge of the river
STEP       = 1097, 1202, 1342, 1486   top face of each step
poles      = x 30 and x 915, rope hangs from y 950
```

If a painting is replaced, the far bank, river, steps and poles must sit in the same places, or these numbers must be measured again.

The top 12% of each painting is always cropped off, so the painted moon in `night.webp` is never shown. Stars and the moon are drawn by code.

## How it was generated

1. A "look test" image of the full scene to agree the style: joyful hand-painted gouache, saturated colours, 9:16.
2. In the same chat: "remove every lamp, the dog, floating lamps, boat, lanterns, birds and flags, keep everything else identical". That gave the empty evening scene.
3. "Repaint the same empty scene at early morning" and "at night, festive not gloomy, no stars".
4. A 3 x 3 sheet of objects on a transparent background, each object separate, no shadows, no glow.
5. A 2 x 2 sheet of the white dog in four poses, all facing left, transparent background.

## Rebuilding `/art`

```
python3 tools/cut_art.py path/to/originals art
```
