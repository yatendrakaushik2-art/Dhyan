# Dhyan

Tap once and study. A focus timer with a journal and three sounds.

Live app: https://yatendrakaushik2-art.github.io/Dhyan/

Dhyan is a personal, single-user web app. It installs to a phone home screen, works offline, has no ads, no account and no server. All data stays in the browser on the device.

## Contents

1. [Two pages](#two-pages)
2. [What the main screen does](#what-the-main-screen-does)
3. [A session, step by step](#a-session-step-by-step)
4. [The sounds](#the-sounds)
5. [The journal](#the-journal)
6. [Project layout](#project-layout)
7. [Architecture](#architecture)
8. [Data model](#data-model)
9. [Backup](#backup)
10. [Running and testing locally](#running-and-testing-locally)
11. [Releasing](#releasing)
12. [Sound credits and licences](#sound-credits-and-licences)
13. [Design decisions](#design-decisions)
14. [Known limits](#known-limits)
15. [History](#history)

## Two pages

| Page | What it is |
| --- | --- |
| `index.html` | The main screen, and the one the link opens. One circle, three sounds, two lengths, one switch. Since 5.0.0 |
| `full.html` | The 4.2.0 app, unchanged: retro display, four tabs, 84 recordings, tone generator, full journal, Setup |

Both share one journal. [REMOVED.md](REMOVED.md) lists everything that left the main screen, where it lives in `full.html`, and how to bring one item back. The rest of this file describes `index.html` unless it says otherwise. For how `full.html` works inside, read the README at commit `63654bf`.

## What the main screen does

| On screen | What it does |
| --- | --- |
| The circle | Tap to start. Tap again to stop. While running it shows the time left, and the ring fills as time passes |
| Focus, Gayatri, Rain | The sound for the session |
| 25 min, 50 min | The focus length. The break after it is 5 or 10 minutes |
| Begin with Gayatri, 3 min | On by default. The session opens with the Gayatri before the timer starts |
| Journal | Opens the journal sheet. Shows the number of sessions done today |

All of these except the circle disappear while a session runs. The last choices are remembered, so the usual path is one tap.

There is no volume control. Use the phone's volume keys. Light and dark follow the phone.

## A session, step by step

```
idle  ->  open (Gayatri, 8 mantras)  ->  focus (25 or 50 min)  ->  rest (5 or 10 min)  ->  idle
```

1. **Tap.** If the switch is on and the sound is not Gayatri itself, the opening begins: tanpura and guide voice, the mantra on screen, a count of mantras. It lasts eight mantras, 3 min 11 s. The opening always ends in the silent breath after a mantra, never in the middle of a line.
2. **Glide.** The chosen sound fades in while the tanpura rings on for 3 seconds and then fades. The focus timer starts at this moment, at the full 25:00 or 50:00.
3. **Focus ends.** The sound fades out, a soft bowl rings, the session is written to the journal and the break starts by itself. The screen asks what was studied.
4. **Break ends.** The bowl rings again and the screen returns to the start. The next session needs a tap, so the timer never runs on with nobody at the desk.

Tapping the circle at any point returns to the start. During focus, the minutes done are saved if there is at least one. During the opening or the break, nothing is lost.

## The sounds

The sounds are Naad 5.0.0's: the same recipes, levels and code. `naad.js` is a byte-for-byte copy of Naad's `sounds.js`, and `MODES`, `SCORE`, `createGuide()` and `bell()` in `index.html` are copied from Naad's `index.html` without a change.

| Sound | Recipe | Notes |
| --- | --- | --- |
| Focus | Binaural beat, carrier 360 Hz, beat 40 Hz: 340 Hz in the left ear, 380 Hz in the right. Brown noise under it at level 0.5 | Earphones needed. The beat only exists when each ear gets its own tone |
| Gayatri | Tanpura on Sa 138.59 Hz (four strings: Pa below, Sa, Sa, low Sa). A triangle-wave guide voice an octave up sings the pitch line of the mantra | Aloud or within. No earphones needed |
| Rain | One looping rain recording at level 0.6 | No earphones needed. Works offline after the app has been opened online once |

**The Gayatri pitch line.** `SCORE` holds the mantra (Rigveda 3.62.10, with Om and the vyahritis) as four lines of syllables, each `[pitch, beats]`. The pitches are the three Vedic accents relative to Sa: `L` anudatta 8/9, `M` udatta 1, `H` svarita 16/15, and `R` a long svarita that starts on Sa and rises. With the voice an octave over Sa these are 246.4, 277.2 and 295.7 Hz. `BEAT`, `GAP` and `BREATH` set the pace. One mantra takes 23.9 s.

**Fades.** Nothing starts or stops abruptly. The tone ramps in over 0.9 s and out with a 0.3 s time constant. Backgrounds fade with a 0.4 s time constant. The tanpura and the voice fade the same way, and every pitch change of the voice is a glide. This is all inside the Naad engine.

## The journal

The journal answers one question: what did I study, and how many sessions?

- A session is saved the moment focus ends, or when it is stopped after at least a minute. It is saved under the subject used last.
- The screen then asks "What did you study?" and offers the five most recent subjects and a box for a new one. One tap corrects the subject. Starting the next session without answering keeps the subject it was saved under.
- The journal sheet shows today, the last 7 days and all time, by subject: sessions and time.
- A study day runs from 4 am to 4 am, so a session after midnight counts with the evening it belongs to.

The 7 day chart, the daily goal and the full list of sessions are in `full.html`, on the same data.

## Project layout

```
index.html            The main screen: markup, styles and script
naad.js               Sound engine. A copy of sounds.js from Naad 5.0.0. Do not edit here
audio/rain.opus       The rain recording, copied from Naad
full.html             The 4.2.0 app, unchanged
sounds.js             full.html's tone generator (an older copy of the Naad engine)
recordings.js         full.html's list of recordings and their player
sounds/               full.html's 84 recordings (about 105 MB), and CREDITS.md
sw.js                 Service worker: offline cache and install support
manifest.webmanifest  PWA manifest (name, colours, icons)
icon-192.png          App icon
icon-512.png          App icon, large
README.md             This file
CHANGELOG.md          Release history
REMOVED.md            What left the main screen in 5.0.0 and where it is
```

There is no build step and nothing to install. The main screen makes no request to any other site.

`naad.js` and `sounds.js` both define `window.NaadSound`. Each page loads only its own, so they never meet.

## Architecture

`index.html` holds one script in seven numbered sections. Each starts with a banner comment.

| # | Section | Responsibility |
| --- | --- | --- |
| 1 | What is on the screen | `MODES`, `MINS`, `REST`, `OPENING`, `GLIDE`, `SCORE`. Everything worth changing is here |
| 2 | State | The saved object `S`, `load`, `save`, `tidy` |
| 3 | Helpers | Time and date formatting, the 4 am day boundary (`dayNum`) |
| 4 | Audio | One `AudioContext`, `initAudio`, `createGuide`, `bell`, `sound` |
| 5 | Session | `start`, `focus`, `complete`, `stop`, `tick`, `record`, the wake lock, lock screen controls |
| 6 | Journal | The question (`drawAsk`, `setSubject`), the sheet (`journal`, `tally`), `backup`, `offerRestore` |
| 7 | Screen and boot | `draw` paints everything from state. `build` creates the buttons once |

### Sound

`sound(m)` is the only place that switches sound. It takes one recipe from `MODES`, or `null` for silence, and hands it to the engine:

```js
NaadSound.output(ctx)             // limiter in front of the speakers
NaadSound.createTone(ctx, dest)   // set({freq, mode, beat, wave, vol}), on(bool)
NaadSound.create(ctx, dest, base) // backgrounds: set(id, level), active()
NaadSound.createChant(ctx, dest)  // the tanpura: set({sa, drone, droneVol, bpm}), on(bool), isOn()
NaadSound.keepAlive()             // silent looping audio that keeps the page alive with the screen off
```

`createGuide()` lives in `index.html`, as it does in Naad. It writes one whole mantra onto a single oscillator ahead of time, as pitch and level curves on the audio clock, so the voice keeps time when the phone throttles the page.

The glide out of the opening is the one thing `sound()` adds to Naad's version. When the new recipe is not the Gayatri and the tanpura is sounding, the tanpura is switched off `GLIDE` seconds later instead of at once.

### Time keeping

The opening is timed on the audio clock (`ctx.currentTime`), because the voice is written on that clock. Its length, `OPENING_S`, is worked out from `SCORE` so that it ends 1.3 s into the breath after the last mantra. Focus and the break are timed from timestamps (`t0`, `endAt`), never counted by ticks, so a throttled page cannot lose or invent minutes. `tick` runs four times a second and only checks whether the end has come, then repaints.

### Screen

`draw()` reads `phase` (`idle`, `open`, `focus`, `rest`) and repaints the whole screen. The body class `busy` hides the choices. It is set while a session runs and while the journal question is waiting.

## Data model

State is one JSON object in `localStorage` under the key `dhyan.v1`. It is the same object `full.html` uses. The main screen reads and writes only these parts and carries the rest through untouched:

```js
{
  sessions: [
    { id, t, m, tm, tag, h, full }
    // t: start time in ms, m: minutes of focus, tm: target minutes,
    // tag: subject, h: its colour hue (used by full.html), full: ran to the end
  ],
  tags: [{ n: 'Study', h: 200 }],   // subjects
  tag: 'Study',                     // subject used last
  min: { mode: 'focus', mins: 25, gayatri: true },   // the three choices on the main screen. New in 5.0.0
  set: { awake: true },             // read only: keep the screen on. Changed in full.html, Setup
  lastBackup: 0
}
```

`tidy()` is the single place where saved or imported data is checked. `full.html` owns the other keys (`set`, `pomo`, `snd`); its `adopt()` fills them in if they are missing.

## Backup

```json
{ "app": "dhyan", "version": 3, "exported": "2026-12-01T00:00:00.000Z", "data": { } }
```

The format has not changed, so backups from every earlier version restore, and a backup made here restores in `full.html`.

A web page cannot write to Google Drive by itself. **Back up** opens the phone's share sheet with the file, where Drive is one tap. Save it in `App Backups/Dhyan`. Where the browser cannot share a file, it is saved to Downloads instead. **Restore** takes a backup file, shows what it holds, and asks before replacing anything.

## Running and testing locally

Serve the folder and open it. The rain recording is fetched, so `file://` will not do.

```
python3 -m http.server 8765
```

Install and offline need HTTPS, which GitHub Pages provides.

Before a release, check in light and dark:

1. Each sound starts with a fade, stops with a fade, and the choices hide while it runs.
2. Focus, with earphones: a low tone in the left ear, a higher one in the right, a soft rumble under both.
3. With the switch on: the Gayatri opening, then the glide, then the timer starting at 25:00.
4. A full focus ends with the bowl, the journal question and the break.
5. The journal sheet adds up. Back up, then Restore the same file.
6. `full.html` still opens and shows the same sessions.

To confirm the Focus tone, render it offline in the browser console and count cycles per channel:

```js
const o = new OfflineAudioContext(2, 48000 * 8, 48000), t = NaadSound.createTone(o, o.destination);
t.set({ freq: 360, mode: 'binaural', beat: 40, wave: 'sine', vol: 0.42 }); t.on(true);
const b = await o.startRendering();
[0, 1].map((ch) => { const x = b.getChannelData(ch); let n = 0; for (let i = 96001; i < 384000; i++) if (x[i - 1] < 0 && x[i] >= 0) n++; return n / 6; });   // [340, 380]
```

5.0.0 was tested this way in headless Chrome with Playwright: 120 checks, with the clock jumped forward for the long waits and the Gayatri opening run in real time.

## Releasing

1. Change the files.
2. Bump `SHELL` in `sw.js`. If a file was added, renamed or removed, update `FILES` too.
3. If `naad.js` changed, bump the `?v=` on it in `index.html`.
4. Add an entry to `CHANGELOG.md`. If something left the main screen, add it to `REMOVED.md`.
5. Merge to `main`. GitHub Pages serves the `main` branch root.

Installed copies pick up a new release the next time they are opened with a connection, because the site's own files are fetched network first.

**Taking a new Naad engine.** Copy Naad's `sounds.js` over `naad.js` without editing it. If Naad changed `MODES`, `SCORE`, `createGuide()` or `bell()`, copy those across as well. Dhyan never changes the Naad repository.

## Sound credits and licences

| Sound | Source | Licence |
| --- | --- | --- |
| Rain (`audio/rain.opus`) | alex36917, [Freesound 524605](https://freesound.org/people/alex36917/sounds/524605/), by way of Naad | CC BY |
| Focus tone, brown noise, tanpura, guide voice, bowl | Made in the browser | None needed |
| The 84 recordings in `sounds/` (used by `full.html`) | [Moodist](https://github.com/remvze/moodist) | See [`sounds/CREDITS.md`](sounds/CREDITS.md) |

## Design decisions

- **One tap.** Every choice on the way to studying is a place for the mind to wander. The last choices are remembered, and everything but the circle hides while a session runs.
- **Ask after, not before.** The subject is asked when the session is over. The session is already saved by then, so the question can be ignored.
- **Fixed recipes.** A sound has no sliders. The levels are Naad's, and loudness is the phone's job.
- **The break starts itself, the next focus does not.** Rest should not need a decision. Sitting down again should be one.
- **Nothing deleted.** The old app is one address away and shares the journal, so cutting the main screen cost no data and no feature.
- **No streaks, no goals, no penalties.** The journal counts what was done. Stopping early still saves the minutes.
- **Local only.** No account and no sync. Backup is a file the user keeps.

## Known limits

- Binaural beats need earphones. Through a speaker, Focus is two plain tones.
- The accents of the Gayatri are relative to the reciter's own Sa. No text fixes them to a frequency, and 138.59 Hz is a common choice, not a prescribed one. The accent marks follow the commonly printed text and were not checked against a recording.
- A session does not survive the page being closed or reloaded. Minutes are saved when focus ends or is stopped.
- Phones throttle a page that is off screen. The silent keep-alive track holds the page awake while a session runs, but if the phone still suspends it, the bowl can be late. The recorded minutes are still exact.
- Rain needs one visit online before it works offline.
- Sharing a backup file from the browser depends on the phone. If the share sheet does not open, the file is in Downloads.
- Clearing browser data for the site erases the journal. Keep backups.

## History

Versions 1 to 3 were focus timers built around a growing tree, then a river of lamps, then a painted forest. Version 4 was a retro Pomodoro timer with a sound mixer, and is kept as `full.html`. Version 5 is one circle. The git history and `CHANGELOG.md` keep the record.
