# Dhyan

A focus timer where every session grows a tree, and the trees become your own forest.

Live app: https://yatendrakaushik2-art.github.io/Dhyan/

Dhyan is a personal, single-user web app. It installs to a phone home screen, works offline, has no ads, no account and no server. All data stays in the browser on the device.

## Contents

1. [The idea](#the-idea)
2. [Features](#features)
3. [How a session is scored](#how-a-session-is-scored)
4. [Project layout](#project-layout)
5. [Architecture](#architecture)
6. [Data model](#data-model)
7. [Backup format](#backup-format)
8. [Running and testing locally](#running-and-testing-locally)
9. [Releasing](#releasing)
10. [Design decisions](#design-decisions)
11. [Known limits](#known-limits)

## The idea

The scene is a painted meadow. It follows the real clock: day, dusk, night, dawn.

The app has two scenes, kept apart on purpose so that neither is crowded.

1. **Grow screen.** Only the tree, the time and one button. Before a session it shows the tree you are about to grow, at the size the chosen length will give. Three pills set the kind of tree (Neem, Gulmohar, Amaltas, Banyan), the subject, and timer or stopwatch. Each pill steps to its next value when tapped.
2. **Grow.** Press Plant and a seed sprouts, becomes a sapling, a young tree, then the tree you chose. It keeps growing for the whole session and bends in the wind while it does.
3. **Plant.** When the session ends the tree goes to your forest. "See it in your forest" opens the Forest tab, the tree flies in, and a tap on the meadow moves it to the spot you want.
4. **Forest tab.** Every tree you ever grew stands there, swaying. The count is at the top.

| Detail | Rule |
| --- | --- |
| Tree size | Longer session, bigger tree. 25 minutes is a small tree, 2 hours is full size |
| Stopping early | Whatever has grown is planted (a sprout, a sapling, a young tree). Nothing dies |
| Steady | A tree you never left keeps shedding leaves or petals on the wind |
| The dog | Zorro sits beside the tree while it grows, wanders by day, sleeps at night |

Touch in the forest: tap a tree and it shakes loose some leaves and tells you its session. Tap the grass and the dog comes. Tap the dog and it hops. Swipe across the meadow for a gust of wind. On the Grow screen, tap the tree to change its kind.

## Features

- Timer (5 to 180 min) and open-ended stopwatch
- Pause, discard within the first 2 minutes, two-tap confirmation to end early
- Four kinds of tree, subjects with their own colour
- Daily goal, 7 day chart, per-subject totals, full session list with remove
- A study day runs 4 am to 4 am, so late-night sessions count with the day they belong to
- Break timer after each session, with a suggested length
- A running session survives reload, crash or the phone killing the tab
- End chime, vibration and (when allowed) a notification
- Screen wake lock while a session runs
- Backup to a JSON file or to text, and restore from either
- Installable PWA, fully offline after first load

## How a session is scored

| Field | Meaning | Rule |
| --- | --- | --- |
| `m` | minutes of focus | Elapsed time minus pauses. A timer session is capped at its target |
| `tm` | minutes the tree is sized for | Timer: the target. Stopwatch: `m` |
| `g` | growth, 0 to 1 | Timer: `m / target`. Stopwatch: `m / 20`, capped at 1 |
| `k` | kind of tree | Index into `KINDS` |
| `full` | finished | Timer: reached the target. Stopwatch: ran 10 minutes or more |
| `steady` | never left | The app was never hidden for more than 20 seconds while running |
| `px`, `py` | chosen spot | Only present if the user tapped a spot. Otherwise the tree is placed automatically |

A session is recorded only if `m` is at least 1 minute.

Time is always derived from timestamps (`Date.now() - t0 - paused`), never from counting ticks. A throttled background tab cannot lose or invent minutes.

What a tree looks like comes from two functions in section 3:

- `stage(g)` picks the piece (sprout, sapling, young, or the chosen kind) and its height as a share of the final height.
- `sizeByMin(tm)` gives the final height as a share of `T0`, the height of a full two hour tree.

## Project layout

```
index.html            The whole app: markup, styles and script in one file
art/                  Paintings and cut-out pieces (WebP). See docs/ART.md
docs/ART.md           What each art file is, where it is placed, how it was made
tools/cut_art.py      Turns the original artwork into the files in art/
sw.js                 Service worker: offline cache and install support
manifest.webmanifest  PWA manifest (name, colours, icons)
icon-192.png          App icon
icon-512.png          App icon, large
README.md             This file
CHANGELOG.md          Release history
```

There is no build step and no dependency to install. `tools/cut_art.py` is only needed when the artwork changes. The only outside request is Google Fonts, and the app falls back to system fonts when offline.

## Architecture

`index.html` holds one script, split into ten numbered sections. Each section starts with a banner comment.

| # | Section | Responsibility |
| --- | --- | --- |
| 1 | State | The single state object `S`, load, save, migration (`adopt`) |
| 2 | Helpers | Seeded random numbers, date and time formatting |
| 3 | Scene | `Scene(canvas, src, opt)`: the meadow, the trees, the dog, all motion and touch |
| 4 | Session engine | Start, pause, finish, away detection, chime, wake lock |
| 5 | Grow screen | The floating clock, the three pills and the control sheet in its three states: idle, running, done |
| 6 | Journal | Today, totals, 7 day chart, subjects, session list |
| 7 | Settings | Goal, rules, subjects |
| 8 | Backup and restore | File and text export, validated import |
| 9 | Example forest | A generated 140 hour forest shown to new users |
| 10 | Navigation, install, boot | The four tabs (`go`), the lazily created forest scene, install prompt, service worker registration |

### The scene

`Scene` knows nothing about timers. It calls `src()` every frame and draws what it gets back:

```js
{ seed, sessions, active, preview, placing }
// active:  { g, k, min, paused, away, done } for the running (or just finished) session, or null
// preview: { k, min } the tree to show while nothing is growing, or null
// placing: id of the tree that may still be moved, or null
```

There are two instances, chosen by `opt.mode`:

| Mode | Used by | Draws |
| --- | --- | --- |
| `home` | Grow screen | The growing tree (30% larger, kept inside the frame by `heroOf`), the dog sitting beside it. No planted trees |
| `forest` | Forest tab, example forest | Every planted tree, the dog wandering. No growing tree |

It reports back through `opt`: `onTree(session)`, `onPlace(x, y)`, `onHeroTap()`, `onEnv(env)`, `onLayout({clockY})`.

The artwork is painted, not drawn by code. Rendering is split in two for speed:

- **Static layer** (`paintStatic`): the two meadow paintings cross-faded for the current hour (`envAt`), plus a warm band along the hills at dawn and dusk. Painted to an offscreen canvas at most once a minute.
- **Dynamic layer** (`frame`): everything that moves. About 30 frames per second, stopped when the tab is hidden, 2 frames per second when the system asks for reduced motion.

How the life is made:

| Effect | Technique |
| --- | --- |
| Wind in the grass | The meadow part of the static layer is redrawn as 46 thin strips, each sliding sideways on a travelling sine wave |
| Trees bending | A big tree is drawn in 12 to 18 horizontal slices. Each slice slides further the higher it is (`up^1.7`), so the trunk stays rooted and the crown bends. Small far trees use a single sheared draw |
| Growth | Height comes from `stage(g) * sizeByMin(min)`, recomputed every frame, so the tree grows continuously. A change of piece triggers a small shake and a burst of leaves |
| Leaves and petals | `leafChips` clips six small scraps out of each tree's own crown. They are the particles, so Gulmohar sheds red and Amaltas sheds yellow |
| Depth | `persp(y)` scales everything by its ground line. Trees, the dog and the growing tree are drawn far to near in one pass, so the dog can walk behind a tree |
| Night | Pieces get a moonlit copy (`tinted`) blended in by the night amount. Stars, moon, shooting stars and fireflies are light drawn by code |
| Gust | A swipe adds to `gust`, which decays each frame and feeds the grass, the trees and the leaves |
| Transplant | `transplant(id, height)` flies the finished tree from the front to its spot over 1.1 s |

All positions are written in pixels of the original paintings (941 x 1672) and converted with `X()` and `Y()`. The painting covers the width of the screen and stands on its bottom edge, so a shorter screen shows less sky, never less meadow.

Everything random in the scene comes from `rng(seed)`. The seed is created once per device, so trees never shuffle between visits.

### Where trees stand (`layout`)

- A tree with `px, py` stands where the user put it.
- Otherwise it is scattered by a low-discrepancy sequence over the planting band, pushed off the footpath (`pathX`) and kept clear of the front where the next tree grows.
- At most the 320 most recent trees are drawn. All sessions still count in the totals.

## Data model

State is one JSON object in `localStorage` under the key `dhyan.v1`.

```js
{
  v: 2,                       // schema version
  seed: 123456789,            // per-device seed for the scene
  born: 1764441000000,        // first run, ms
  sessions: [
    { id, t, m, tm, tag, h, k, g, full, steady, px, py }
    // id: string, t: start time in ms, tag: subject name, h: subject hue.
    // The rest are in the scoring table above. px and py are optional.
  ],
  tags: [{ n: 'Study', h: 200 }],
  tag: 'Study',               // selected subject
  kind: 0,                    // selected kind of tree
  set: { goal: 240, steady: true, sound: true, awake: true, dur: 45, mode: 'timer' },
  active: null,               // running session, or null
  lastBackup: 0               // ms
}
```

`adopt()` is the single place where older or imported data is brought up to the current shape. Sessions saved before kinds existed have no `k` or `g`: they are drawn as full trees (`g = 1`, or 0.5 if ended early) with a kind chosen by their position. Add new migrations there.

## Backup format

```json
{ "app": "dhyan", "version": 2, "exported": "2026-11-30T00:00:00.000Z", "data": { } }
```

`data` is the state object with `active` set to `null`. Restore validates `app` and the shape of `data`, shows what will be replaced, and asks before replacing. Backups made under the earlier app name (`akshay`) are still accepted.

Backup files belong in Google Drive under `App Backups/Dhyan`.

## Running and testing locally

Open `index.html` in a browser. That is enough for everything except install and offline, which need HTTPS (GitHub Pages provides it).

Development hook: add `#h=<hour>` to the URL to force the time of day without changing the device clock.

```
index.html#h=9      day
index.html#h=18.4   dusk
index.html#h=0.5    night
```

To see a full forest without real data, use the "See it after 140 hours" button (shown until three sessions exist).

## Releasing

1. Change the files.
2. If a file listed in `SHELL` in `sw.js` was added, renamed or removed, update the list and bump `CACHE`.
3. Add an entry to `CHANGELOG.md`.
4. Commit and push to `main`. GitHub Pages serves the `main` branch root.

Installed copies pick up a new release the next time they are opened with a connection, because the page is fetched network-first.

## Design decisions

- **Painted art, coded motion.** Code-drawn shapes looked flat. Paintings give the look, code gives the life.
- **Two calm screens instead of one busy one.** Version 3.0 put the growing tree, the whole forest, the dog and three rows of chips on one screen, and it felt cluttered. Growing and collecting are separate moments, so they get separate screens.
- **The loop comes first.** Watch one thing grow, place it, see the collection. Earlier versions had a pretty scene and no loop, and felt empty.
- **No punishment.** Focus apps that destroy progress on a slip create guilt and get abandoned. Here a slip only withholds a reward, and an early stop still plants something.
- **No streak counter.** The journal reports "planted on N of the last 30 days" instead of a streak that can break.
- **One file, no build.** The app is small and personal. One file can be read top to bottom and deployed by copying it.
- **Local only.** No account and no sync means no server to pay for and nothing to leak. The cost is that backup is manual.

## Known limits

- A web app cannot block other apps. Dhyan can only notice that it was left.
- Locking the phone looks the same to a web page as switching apps. The wake lock keeps the screen on to avoid that. If the browser refuses the wake lock, turn off the steady rule or keep the screen on yourself.
- Background timers are throttled by mobile browsers, so the end chime can be late if the app is not on screen. The recorded time is still exact.
- Clearing browser data for the site erases the forest. Keep backups.
- There is one walking pose pair for the dog and one piece per kind of tree, so close up the motion is a bend and a sway, not frame-by-frame animation.
