# Dhyan

A timer app that looks like a flip clock. Clock, Timer, Pomodoro and Stopwatch. No sound.

Live app: https://yatendrakaushik2-art.github.io/Dhyan/

Dhyan is a personal, single-user web app. It installs to a phone home screen, works offline, has no ads, no account and no server. All data stays in the browser on the device.

## Contents

1. [Three pages](#three-pages)
2. [What it does](#what-it-does)
3. [The flip cards](#the-flip-cards)
4. [Project layout](#project-layout)
5. [Architecture](#architecture)
6. [Data model](#data-model)
7. [Running and testing locally](#running-and-testing-locally)
8. [Releasing](#releasing)
9. [Design decisions](#design-decisions)
10. [Known limits](#known-limits)
11. [History](#history)

## Three pages

| Page | What it is |
| --- | --- |
| `index.html` | The main screen, and the one the link opens. The flip clock. Since 6.0.0 |
| `v5.html` | The 5.0.0 screen, unchanged: one circle, Focus, Gayatri and Rain sounds from Naad, the journal sheet, backup |
| `full.html` | The 4.2.0 app, unchanged: retro display, four tabs, 84 recordings, tone generator, full journal, Setup |

All three share one journal. [REMOVED.md](REMOVED.md) lists what left the main screen in each cut and where it lives now. The rest of this file describes `index.html`. For how the older pages work inside, read the README at commit `292d81d` (5.0.0) or `63654bf` (4.2.0).

## What it does

Four tabs along the bottom. One display, shared by all of them.

| Tab | Display | Controls |
| --- | --- | --- |
| Clock | Hours, minutes, seconds | 24 hour, Seconds, Date, Keep screen on |
| Timer | Time left | Start, Pause, Resume, Reset, +1 min. Presets from 1 to 90 min, or any length typed as h, min, s |
| Pomodoro | Time left in the phase | Start, Pause, Resume, Skip, Reset. Under "Lengths": focus, break, long break, long break after N, Run on by itself |
| Stopwatch | Time run, with hundredths under it | Start, Stop, Resume, Lap, Reset |

- **Tap the cards** to hide everything but the clock. Tap again to bring the controls back.
- **A dot beside a tab name** means something is running there. Timer, Pomodoro and Stopwatch can all run at once.
- **When time is up** the cards blink and the phone vibrates. The tab comes to the front. There is no sound.
- **Everything survives a reload.** A running timer carries on from where it should be.
- **Pomodoro and the journal.** A finished focus is written to the journal. A focus stopped with Skip or Reset after at least a minute saves the minutes done. The Pomodoro tab shows one line: sessions and minutes today. The full journal is in `v5.html` and `full.html`.

Light and dark follow the phone. The cards are dark in both.

## The flip cards

One card shows one two-digit number. A card is four half-panels:

```
still top      the new number, hidden at first behind the top flap
still bottom   the old number, until the bottom flap covers it
top flap       shows the old number and folds down (0 to -90 degrees, 0.26 s)
bottom flap    carries the new number and drops into place (90 to 0 degrees, 0.26 s later)
```

Each half is a box with `overflow: hidden` holding the full number, anchored to the top or the bottom, so the two halves together make one glyph. The line across the middle is the page background showing through. Sizes are container query units, so a card scales with its own width and needs no script to stay in proportion.

`show(['09', '41', '20'])` keeps one card per item and flips only the cards whose value changed. With reduced motion switched on in the phone, or while the page is hidden, the number changes without the flip.

## Project layout

```
index.html            The main screen: markup, styles and script. No other file is loaded
v5.html               The 5.0.0 screen, unchanged
naad.js, audio/       v5.html's sound engine and rain recording, copied from Naad 5.0.0
full.html             The 4.2.0 app, unchanged
sounds.js             full.html's tone generator
recordings.js         full.html's list of recordings and their player
sounds/               full.html's 84 recordings (about 105 MB), and CREDITS.md
sw.js                 Service worker: offline cache and install support
manifest.webmanifest  PWA manifest (name, colours, icons)
icon-192.png          App icon
icon-512.png          App icon, large
README.md             This file
CHANGELOG.md          Release history
REMOVED.md            What left the main screen and where it is
```

There is no build step and nothing to install. The main screen makes no request to any other site and creates no audio object.

## Architecture

`index.html` holds one script in seven numbered sections. Each starts with a banner comment.

| # | Section | Responsibility |
| --- | --- | --- |
| 1 | State | The saved object `T`, `load`, `save`, `PRESETS` |
| 2 | Helpers | `passed`, `go`, `halt`, and time formatting (`hms`, `text`) |
| 3 | Flip cards | `makeCard`, `show` |
| 4 | Engines | `timerEnd`, `pomoNext`, `pomoBank`, `pomoEnd`, `check`, `alarm`, `quiet` |
| 5 | Journal | `logFocus`, `todayLine` |
| 6 | Screen | `render` paints everything from state. `wake` holds the screen on. `laps`, `fields` |
| 7 | Controls and boot | `build` wires every button through `act` |

### Time keeping

Every running thing is `{run, t0, elapsed}`. `elapsed` is the time banked before the last start and `t0` is when it was last started, so the time passed is `elapsed + (now - t0)`. `go` and `halt` are the only functions that change these. Nothing is counted by ticks, so a sleeping phone, a throttled page or a reload cannot lose or invent time.

`tick` runs five times a second. It calls `check`, which looks at the timer and the Pomodoro whichever tab is showing, and then `render`. The stopwatch's hundredths are painted separately on every animation frame.

### Controls

Every handler is wrapped in `act(fn)`, which silences a blinking alarm, runs the handler, saves, resets the wake lock and repaints. A handler only changes state.

### The alert

`alarm(msg)` adds the class `alarm` to the body (the cards blink), vibrates, and shows a notification through the service worker if the page is hidden and permission was given. Permission is asked for on the first Start. `quiet()` ends it, on any tap or after a minute.

## Data model

Two keys in `localStorage`.

`dhyan.t6`, owned by the main screen:

```js
{
  tab: 'clock',                       // clock | timer | pomo | sw
  h24: false, secs: true, date: true, awake: true,
  timer: { dur, run, t0, elapsed, done },                       // dur in ms
  pomo:  { focus: 25, short: 5, long: 15, every: 4, auto: false, // minutes, and rounds before a long break
           phase: 'focus', round: 1, run, t0, elapsed, began },  // began: when this focus was first started
  sw:    { run, t0, elapsed, laps: [ms, ms] }                    // laps as total time at each lap
}
```

`dhyan.v1`, the journal, shared with `v5.html` and `full.html`. The main screen only appends to `sessions` and touches nothing else:

```js
{ id, t, m, tm, tag, h, full }
// t: start time in ms, m: minutes of focus, tm: target minutes,
// tag: the subject used last, h: its colour hue, full: ran to the end
```

A study day runs from 4 am to 4 am, so a session after midnight counts with the evening it belongs to.

## Running and testing locally

```
python3 -m http.server 8765
```

Install and offline need HTTPS, which GitHub Pages provides.

Before a release, check in light and dark:

1. Clock: the seconds card flips, and each of the four options does what it says.
2. Timer: a preset, a typed length, pause, +1 min, reload while running, and the end (blink and vibration).
3. Pomodoro: a full focus ends, the break is ready, and "Today" counts it. Skip and Reset.
4. Stopwatch: laps, stop and resume, past an hour.
5. A small screen (360 x 640) and landscape.
6. `v5.html` and `full.html` still open and show the same sessions.

To test the long waits quickly, set the Pomodoro lengths to 1 minute. 6.0.0 was tested in headless Chrome with Playwright, 88 checks, with the clock jumped forward.

## Releasing

1. Change the files.
2. Bump `SHELL` in `sw.js`. If a file was added, renamed or removed, update `FILES` too.
3. Add an entry to `CHANGELOG.md`. If something left the main screen, add it to `REMOVED.md`.
4. Merge to `main`. GitHub Pages serves the `main` branch root.

Installed copies pick up a new release the next time they are opened with a connection, because the site's own files are fetched network first.

## Design decisions

- **A timer, and only a timer.** Sound belongs to the separate Naad app. Dhyan tells the time and counts it.
- **One display.** The four tabs change what the cards show, not the layout, so the screen never rearranges itself.
- **Real flaps, in CSS.** No images, no font to load, no library.
- **Nothing deleted.** Each earlier screen is one address away and shares the journal.
- **Local only.** No account and no sync.

## Known limits

- With no sound, a timer cannot wake a sleeping phone. The blink and the vibration are noticed only while the screen is on, which is why "Keep screen on" is on by default. If the phone does sleep, the time is still exact when it wakes, and a timer that ran out shows as finished.
- Vibration needs a phone that allows it for web pages. Android Chrome does. iPhones do not.
- The main screen has no place to choose a subject or to back up. Use `v5.html` or `full.html` for that.
- Clearing browser data for the site erases the journal and the timers.

## History

Versions 1 to 3 were focus timers built around a growing tree, then a river of lamps, then a painted forest. Version 4 was a retro Pomodoro timer with a sound mixer (`full.html`). Version 5 was one circle with the Naad sounds (`v5.html`). Version 6 is a flip clock with no sound. The git history and `CHANGELOG.md` keep the record.
