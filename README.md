# Dhyan

A focus timer where every session lights a lamp on a river.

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

The scene is a flight of stone steps going down to a river.

| What you see | What it means |
| --- | --- |
| Lamps on the steps | Sessions finished today |
| Lamps floating on the river | Sessions from earlier days. The older they are, the nearer the far bank they drift |
| Clay, brass or tall lamp | Session length: under 45 min, 45 to 89 min, 90 min and over |
| Ring of marigold petals | You never left the app during that session |
| Sky lantern | A day on which the daily goal was reached (last 7 shown, older ones become amber stars) |
| Flags on the line | One colour per subject |

Nothing is ever lost or punished. Ending early gives a smaller lamp. Leaving the app costs the petals, not the lamp.

The scene follows the real clock: sun by day, moon and blinking stars by night, with dawn and dusk between. Wind moves the flags, the reeds, the clouds and every flame. Birds cross by day, fireflies and shooting stars by night, a boat passes now and then, and a white dog keeps you company (it sits beside the lamp while a session runs, wanders by day and sleeps at night).

Touch: tap a lamp to read its session, tap the water for ripples, tap the dog and it wags.

## Features

- Timer (5 to 180 min) and open-ended stopwatch
- Pause, discard within the first 2 minutes, two-tap confirmation to end early
- Subjects with their own colour, editable
- Daily goal, 7 day chart, per-subject totals, full session list with remove
- A study day runs 4 am to 4 am, so late-night sessions count with the day they belong to
- Break timer after each session, with a suggested length
- Session survives reload, crash or the phone killing the tab
- End chime, vibration and (when allowed) a notification
- Screen wake lock while a session runs
- Backup to a JSON file or to text, and restore from either
- Installable PWA, fully offline after first load

## How a session is scored

| Field | Rule |
| --- | --- |
| `m` (minutes) | Elapsed time minus pauses. A timer session is capped at its target |
| `full` | Timer: reached the target. Stopwatch: ran 10 minutes or more |
| `steady` | The app was never hidden for more than 20 seconds while running |
| Recorded at all | Only if `m` is at least 1 minute |

Time is always derived from timestamps (`Date.now() - t0 - paused`), never from counting ticks. A throttled background tab cannot lose or invent minutes.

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
| 2 | Helpers | Seeded random numbers, date and time formatting, colour maths |
| 3 | Scene | `Scene(canvas, src, opt)`: draws and animates the ghat |
| 4 | Session engine | Start, pause, finish, away detection, chime, wake lock |
| 5 | Home screen | The control sheet in its three states: idle, running, done |
| 6 | Journal | Today, totals, 7 day chart, subjects, session list |
| 7 | Settings | Goal, rules, subjects |
| 8 | Backup and restore | File and text export, validated import |
| 9 | Example river | A generated 140 hour scene shown to new users |
| 10 | Navigation, install, boot | Tabs, install prompt, service worker registration |

### The scene

`Scene` knows nothing about timers. It calls `src()` every frame and draws what it gets back:

```js
{ seed, sessions, active, goal, hues }
```

The artwork is painted, not drawn by code. Three paintings show the same empty ghat at morning, evening and night. Lamps, flame, marigold ring, boat, lotus, lantern and dog are separate cut-out pieces.

Rendering is split in two for speed:

- **Static layer** (`paintStatic`): the two paintings for the current hour, cross-faded (`envAt` decides which and how much). Painted to an offscreen canvas at most once a minute.
- **Dynamic layer** (`frame`): everything that moves. Runs at about 30 frames per second, stops when the tab is hidden, and drops to 2 frames per second when the system asks for reduced motion.

How the movement is done:

| Effect | Technique |
| --- | --- |
| Water | The river part of the static layer is redrawn as 26 thin strips, each sliding sideways on its own sine wave |
| Flames | One flame piece per lamp, scaled and tilted by flicker and wind, plus additive glow |
| Light | One pre-rendered radial sprite (`glowSprite`) drawn with additive blending. Cheap enough for hundreds of lamps |
| Night | Stars, moon, shooting stars and fireflies are drawn by code. Pieces get a moonlit copy (`tinted`) blended in by the night amount |
| Flags | Triangles on a rope between the painted poles, pushed by the wind value |
| Dog | Four painted poses: sit, sleep and a two-frame walk, flipped for direction |
| Marigolds | The ring piece is revealed through a growing pie-shaped clip while a session runs |

All positions are written in pixels of the original paintings (941 x 1672) and converted with `X()` and `Y()`. The painting covers the width of the screen and is anchored to the bottom, so a shorter screen shows less sky, never fewer steps.

Everything random in the scene comes from `rng(seed)`. The seed is created once per device, so stars and lamp positions never shuffle between visits.

### Placement of lamps (`layout`)

- Today's sessions go on the steps, spread by a golden-ratio sequence. The middle of the two nearest steps is kept clear for the live lamp and the dog.
- Older sessions go on the river. Depth `u` runs from 0 (at the steps) to 1 (far bank): days 1 to 30 fill the near and middle water, older days compress toward the horizon. Size falls with depth.
- At most 450 river lamps are drawn (the nearest ones). All sessions still count in the totals.

## Data model

State is one JSON object in `localStorage` under the key `dhyan.v1`.

```js
{
  v: 2,                       // schema version
  seed: 123456789,            // per-device seed for the scene
  born: 1764441000000,        // first run, ms
  sessions: [
    { id, t, m, tag, h, full, steady }
    // id: string, t: start time in ms, m: minutes, tag: subject name,
    // h: subject hue at the time, full/steady: see scoring table
  ],
  tags: [{ n: 'Study', h: 200 }],
  tag: 'Study',               // currently selected subject
  set: { goal: 240, steady: true, sound: true, awake: true, dur: 45, mode: 'timer' },
  active: null,               // running session, or null
  lastBackup: 0               // ms
}
```

`adopt()` is the single place where older or imported data is brought up to the current shape. Add new migrations there.

## Backup format

```json
{ "app": "dhyan", "version": 2, "exported": "2026-11-30T00:00:00.000Z", "data": { } }
```

`data` is the state object with `active` set to `null`. Restore validates `app` and the shape of `data`, shows what will be replaced, and asks before replacing. Backups made under the earlier app name (`akshay`) are still accepted.

Backup files belong in Google Drive under `App Backups/Dhyan`.

## Running and testing locally

Open `index.html` in a browser. That is enough for everything except install and offline, which need HTTPS (GitHub Pages provides it).

Development hook: add `#h=<hour>` to the URL (the art needs a local web server or GitHub Pages only if the browser blocks `file:` images; Chrome does not) to force the time of day without changing the device clock.

```
index.html#h=9      morning
index.html#h=18     sunset
index.html#h=0.5    night
```

To see a full scene without real data, use the "See this river after 140 hours" button (shown until three sessions exist).

## Releasing

1. Change the files.
2. If a file listed in `SHELL` in `sw.js` was renamed or removed, bump `CACHE` in `sw.js`.
3. Add an entry to `CHANGELOG.md`.
4. Commit and push to `main`. GitHub Pages serves the `main` branch root.

Installed copies pick up a new release the next time they are opened with a connection, because the page is fetched network-first.

## Design decisions

- **Painted art, coded motion.** Code-drawn shapes looked flat. Paintings give the look, code gives the life.
- **One file, no build.** The app is small and personal. One file can be read top to bottom and deployed by copying it.
- **No punishment.** Focus apps that destroy progress on a slip create guilt and get abandoned. Here a slip only withholds a reward.
- **No streak counter.** The journal reports "lamps lit on N of the last 30 days" instead of a streak that can break.
- **A fresh start every day.** The steps empty at 4 am while the river keeps everything, so each day begins clean without losing history.
- **Local only.** No account and no sync means no server to pay for and nothing to leak. The cost is that backup is manual.

## Known limits

- A web app cannot block other apps. Dhyan can only notice that it was left.
- Locking the phone looks the same to a web page as switching apps. The wake lock keeps the screen on to avoid that. If the browser refuses the wake lock, turn off the steady flame rule or keep the screen on yourself.
- Background timers are throttled by mobile browsers, so the end chime can be late if the app is not on screen. The recorded time is still exact.
- Clearing browser data for the site erases the river. Keep backups.
