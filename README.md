# Dhyan

A plain Pomodoro timer with a study journal and background sounds.

Live app: https://yatendrakaushik2-art.github.io/Dhyan/

Dhyan is a personal, single-user web app. It installs to a phone home screen, works offline, has no ads, no account and no server. All data stays in the browser on the device. There is no artwork: the whole look is one liquid-crystal display and a few keys, like a 1980s desk timer.

## Contents

1. [What it does](#what-it-does)
2. [The Pomodoro cycle](#the-pomodoro-cycle)
3. [Sound](#sound)
4. [Project layout](#project-layout)
5. [Architecture](#architecture)
6. [Data model](#data-model)
7. [Backup format](#backup-format)
8. [Running and testing locally](#running-and-testing-locally)
9. [Releasing](#releasing)
10. [Design decisions](#design-decisions)
11. [Known limits](#known-limits)
12. [History](#history)

## What it does

| Tab | Purpose |
| --- | --- |
| Timer | The display, a subject key, a focus-length key, Start, Stop, Skip and a sound switch |
| Sound | 84 recorded ambient sounds that can be mixed, plus a tone or binaural beat at any frequency |
| Journal | Today against the daily goal, 7 day chart, how many times and how long each subject was studied, every session |
| Setup | Timer lengths, daily goal, display, beep, subjects, backup and restore |

## The Pomodoro cycle

Focus, short break, focus, short break ... and a long break after every fourth focus. All four numbers can be changed in Setup. The defaults are 25, 5, 15 and 4.

| Key | What it does |
| --- | --- |
| Start | Starts the phase shown. While running it reads Pause, while paused it reads Resume |
| Stop | Ends the phase. A focus of at least one minute is saved to the journal as a short session |
| Skip | Moves to the next phase. A running focus is saved first, as with Stop |
| Subject | Steps to the next subject. Changing it mid-focus relabels that session |
| Focus | Steps through 25, 30, 45, 50, 60 and 90 minutes. Any other length can be typed in Setup |

When a phase runs out the app beeps three times, buzzes, and (if allowed) shows a notification. With "Run on by itself" switched on, the next phase starts without a tap.

The small squares at the top right of the display are the rounds: one fills in for each focus finished before the next long break. The row of blocks under the digits is progress through the current phase. Up to 99:59 the digits read minutes and seconds. Above that they read hours and minutes.

A study day runs 4 am to 4 am, so a session after midnight counts with the evening it belongs to.

## Sound

The Sound tab holds a mix and one switch. Choose any number of ambient sounds and, if wanted, a tone. "Play sound" plays the mix. The same switch is on the Timer tab.

- **Ambience:** 84 recorded sounds in eight groups (Nature, Rain, Animals, Places, Urban, Transport, Things, Noise). A recording downloads the first time it is played, then works offline. Any number can be mixed, under one level slider.
- **Tone:** any frequency from 1 to 20000 Hz, the traditional solfeggio presets, and binaural beats (delta to gamma). This is the core of the separate [Naad](https://github.com/yatendrakaushik2-art/naad) app.
- **Only during focus:** the mix starts with each focus session and stops for breaks.

Sound is independent of the timer. It can play with no timer running, and the timer can run in silence.

Every ambient sound is a recording, played by `recordings.js` from the `sounds/` folder. They are the sound library of [Moodist](https://github.com/remvze/moodist). Licences are in [`sounds/CREDITS.md`](sounds/CREDITS.md). The tone is generated in the browser by `sounds.js`.

Versions 4.0.0 and 4.1.0 also had sixteen sounds synthesised by `sounds.js`. They were removed from the app in 4.2.0. The code for them is still in `sounds.js`, because that file is shared with Naad, which uses it.

## Project layout

```
index.html            The app: markup, styles and script
sounds.js             Tone generator, limiter and keep-alive track. The same file is used by the Naad app
recordings.js         The list of ambient sounds and the player for them. Dhyan only
sounds/               84 recordings in eight folders (about 105 MB), and CREDITS.md
sw.js                 Service worker: offline cache and install support
manifest.webmanifest  PWA manifest (name, colours, icons)
icon-192.png          App icon
icon-512.png          App icon, large
README.md             This file
CHANGELOG.md          Release history
```

There is no build step and nothing to install. The recordings make the repository about 105 MB, but the app itself is still about 150 KB: a phone downloads a recording only when it is first played. The only outside request is one Google Font (IBM Plex Mono), and the app falls back to the system monospace font when offline.

`sounds.js` is shared with Naad by copying. When it changes here, copy it to the Naad repository as well (and the other way round), then bump the cache name in both `sw.js` files.

## Architecture

`index.html` holds one script in eleven numbered sections. Each starts with a banner comment.

| # | Section | Responsibility |
| --- | --- | --- |
| 1 | State | The single state object `S`, load, save, migration (`adopt`) |
| 2 | Helpers | Date and time formatting, the 4 am day boundary (`dayNum`) |
| 3 | Display | The seven-segment digits, built once as SVG polygons and lit by class (`showDigits`, `showTime`) |
| 4 | Sound | One `AudioContext`, the chosen mix (`recState`), the play switch (`soundOn`, `soundOff`, `applySound`), the beep |
| 5 | Timer engine | `startKey`, `stopKey`, `skipKey`, `complete`, `advance`, `record` |
| 6 | Timer screen | `timerUI` and the key handlers |
| 7 | Sound screen | `soundUI`, `soundKey` and their handlers |
| 8 | Journal | Today, totals, 7 day chart, by-subject table, session list |
| 9 | Setup | Timer lengths, theme, subjects |
| 10 | Backup and restore | File and text export, validated import |
| 11 | Navigation, install, boot | Tabs (`go`), install prompt, service worker, media keys |

### Time keeping

A running phase is `S.pomo.run = {t0, paused, pAt, target, tag}`. Elapsed time is always `(pAt || now) - t0 - paused`. Nothing is counted by ticks, so a throttled background tab, a reload or a crash cannot lose or invent minutes. `S.pomo` is saved on every change, so a timer survives the page being closed.

`tick` runs four times a second. It only checks whether the target has been reached and repaints the digits.

### The display

Each digit is seven SVG polygons (segments a to g). `SEGS` maps a digit to the segments that light. Unlit segments keep a faint fill, as on a real LCD. The colon blinks once a second while a timer runs. Colours come from CSS variables, so the same markup is a grey-green display by day and an amber backlit one at night.

### The sound engine (`sounds.js`)

Dhyan uses `createTone`, `output` and `keepAlive` from this file. `SCENES` and `create` (the synthesised scenes) are used by Naad only.

```js
NaadSound.SCENES                // [{id, name}]
NaadSound.create(ctx, dest)     // mixer: set(id, level), level(id), active(), stopAll()
NaadSound.createTone(ctx, dest) // set({freq, beat, vol}), on(bool)
NaadSound.output(ctx)           // limiter in front of the speakers
NaadSound.keepAlive()           // silent looping audio that keeps sound alive with the screen off
```

Steady parts of a sound are looping noise buffers (white, pink, brown) shaped by filters and slow oscillators. Events such as raindrops, thunder, birds, crickets and rail joints are short one-shot nodes. `k.every(fn)` schedules them about a second ahead on the audio clock, so they stay in time when the browser throttles JavaScript timers.

Each sound has a loudness trim (`TRIM`) set by measurement, so all sixteen sit at a similar level for the same slider position. The header comment in `sounds.js` explains how to add a sound.

### Recorded sounds (`recordings.js`)

```js
DhyanRec.GROUPS                   // [{id, name, sounds: [{id, name, src, trim}]}]
DhyanRec.ALL                      // the same sounds as one flat list
DhyanRec.has(id)                  // is this id a recording?
DhyanRec.create(ctx, dest, tell)  // mixer: set(id, level), level(id), state(id), active(), stopAll()
```

The mixer has the same shape as `NaadSound.create`. Sound ids start with `rec:` (for example `rec:rain/rain-on-window`). The saved mix `S.snd.amb` holds only these ids. `adopt` drops any other id, which removes synthesised scenes saved by 4.0.0 and 4.1.0.

Playing a recording fetches the file, decodes it with `decodeAudioData` and loops it through a gain node. `tell(id, state)` reports `loading`, `playing` or `error` to the page. On `error` the page removes the sound from the mix and says why. Decoded audio is large (a three-minute stereo file is about 70 MB in memory), so it is released when the sound is switched off and decoded again from the cached file next time.

Each recording has a loudness trim measured with `ffmpeg -af volumedetect`, so the quiet ones (crickets, a ceiling fan) and the loud ones (a temple bell) sit at a similar level. The formula is in the header of `recordings.js`.

**Offline.** `sw.js` keeps recordings in a second cache, `dhyan-audio-v1`, cache first and never refreshed. A release that bumps `CACHE` leaves it alone, so the phone does not download the same audio twice.

**Adding a recording.** Put the file in `sounds/<group>/`, add `[file name, label, trim]` (no extension means `.mp3`) to that group in `recordings.js`, and credit it in `sounds/CREDITS.md`.

## Data model

State is one JSON object in `localStorage` under the key `dhyan.v1`.

```js
{
  v: 3,                       // schema version
  born: 1764441000000,        // first run, ms
  sessions: [
    { id, t, m, tm, tag, h, full }
    // t: start time in ms, m: minutes of focus, tm: target minutes,
    // tag: subject, h: its hue at the time, full: ran to the end
  ],
  tags: [{ n: 'Study', h: 200 }],
  tag: 'Study',               // selected subject
  set:  { focus: 25, short: 5, long: 15, every: 4, auto: false, goal: 240, sound: true, awake: true, theme: 'auto' },
  pomo: { phase: 'focus', round: 1, run: null },
  snd:  { toneOn: false, freq: 528, bin: false, beat: 10, tvol: 0.5, amb: { rain: 1 }, avol: 0.55, focusOnly: false },
  lastBackup: 0
}
```

`adopt()` is the single place where older or imported data is brought up to this shape. Sessions recorded by the earlier tree and lamp versions are kept as they are. Their extra fields (`k`, `g`, `steady`, `px`, `py`) are ignored.

## Backup format

```json
{ "app": "dhyan", "version": 3, "exported": "2026-11-30T00:00:00.000Z", "data": { } }
```

`data` is the state object with no timer running. Restore validates `app` and the shape of `data`, shows what will be replaced, and asks first. Backups from every earlier version are accepted.

Backup files belong in Google Drive under `App Backups/Dhyan`.

## Running and testing locally

Open `index.html` in a browser. Install and offline need HTTPS, which GitHub Pages provides.

To test a full cycle quickly, set Focus and Short break to 1 minute in Setup and switch on "Run on by itself".

## Releasing

1. Change the files.
2. If a file in `SHELL` in `sw.js` was added, renamed or removed, update the list and bump `CACHE`.
3. If `sounds.js` changed, copy it to the Naad repository and release that too.
4. Add an entry to `CHANGELOG.md`.
5. Commit and push to `main`. GitHub Pages serves the `main` branch root.

Installed copies pick up a new release the next time they are opened with a connection, because the page is fetched network-first.

## Design decisions

- **A tool, not a toy.** Earlier versions grew trees and lit lamps. They were pleasant to look at and kept getting redesigned instead of used. The timer is now the whole product.
- **No artwork.** The look is type, a seven-segment display and physical-looking keys. Nothing to load, nothing to tire of.
- **Recorded sound, loaded on demand.** Version 4.0.0 synthesised its sounds to stay tiny and licence-free, at the cost of realism. 4.1.0 added recordings and 4.2.0 made them the only ambient sounds. They cost repository size and licences to track, so they load one at a time, only when played. The cost is that no ambient sound works offline until it has been played once.
- **Sound and timer are separate.** Either works without the other. One optional switch links them.
- **No streaks, no penalties.** The journal counts what was done. Stopping early still saves the minutes.
- **Local only.** No account and no sync. Backup is a file the user keeps.

## Known limits

- Mobile browsers throttle background pages, so the end beep can be late if the app is not on screen. The recorded time is still exact. Playing a sound keeps the page alive and makes the beep punctual.
- Binaural beats need headphones. Phone speakers cannot reproduce tones much below 150 Hz.
- A recording needs a connection the first time it is played. Mixing many long recordings at once uses a lot of memory on a phone.
- The recordings loop as plain audio files, so a few have an audible seam where the loop restarts.
- Clearing browser data for the site erases the journal. Keep backups.

## History

Versions 1 to 3 were focus timers built around a growing tree, then a river of lamps, then a painted forest. Version 4 removed all of that. The git history and `CHANGELOG.md` keep the record.
