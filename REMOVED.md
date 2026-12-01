# What was taken off the main screen in 6.0.0

On 1 Dec 2026, a few hours after 5.0.0, Dhyan became a plain timer app that looks like a flip clock: Clock, Timer, Pomodoro and Stopwatch. All sound left the main screen. Nothing was deleted from the repository.

| What you want back | Where it is |
| --- | --- |
| The 5.0.0 one-circle screen with the Naad sounds, working | `v5.html`. Open `https://yatendrakaushik2-art.github.io/Dhyan/v5.html` |
| The 4.2.0 retro app, working | `full.html`. Open `https://yatendrakaushik2-art.github.io/Dhyan/full.html` |

Neither page is linked from the main screen. Type the address, or ask Claude. All three pages share one journal.

| Removed in 6.0.0 | What it was | Where it is |
| --- | --- | --- |
| All sound | Focus (40 Hz beat over brown noise), Gayatri (tanpura and guide voice), Rain, the bowl at the end | `v5.html`, `naad.js`, `audio/rain.opus` |
| Begin with Gayatri, 3 min | The Gayatri opening before a focus session | `v5.html` |
| The mantra on screen | The Gayatri text with the sung line lit, and the mantra count | `v5.html` |
| The one circle | Tap to start and stop, with a progress ring | `v5.html` |
| The journal question | "What did you study?" after a session | `v5.html`. The main screen still saves each finished Pomodoro focus, under the subject used last |
| The journal sheet | Today, 7 days and all time by subject | `v5.html`, and the fuller Journal tab in `full.html`. The main screen keeps one line: sessions and minutes today |
| Backup and restore | Back up to Drive through the share sheet, restore from a file | `v5.html`, Journal. Also `full.html`, Setup |

Kept from before: timestamps for all time keeping, the 4 am study day, the journal data.

To bring sound back to the main screen, copy `initAudio()`, `sound()` and `bell()` from `v5.html` and load `naad.js`.

---

# What was taken off the main screen in 5.0.0

On 1 Dec 2026 Dhyan was cut down to one circle, three sounds, two lengths and one switch, and the retro look was dropped. Nothing was deleted from the repository. This file says what left the main screen and where each thing is now.

## Where everything went

| What you want back | Where it is |
| --- | --- |
| The whole old app, working | `full.html`. Open `https://yatendrakaushik2-art.github.io/Dhyan/full.html` |
| The old app's code | `full.html` is the 4.2.0 `index.html`, moved without a change (git records it as a pure rename) |
| The exact 4.2.0 release | Commit `63654bf` on `main` |
| The 84 Moodist recordings | `sounds/` and `recordings.js`, unchanged |
| The old tone generator | `sounds.js`, unchanged |

`full.html` is not linked from the main screen, on purpose: fewer places to wander. Type the address, or ask Claude.

Both pages read and write the same journal (storage key `dhyan.v1`). A session done on the main screen shows in the old Journal tab, and the other way round. The old app's settings are still inside that saved object and are left alone.

## Removed from the main screen

| Removed | What it was | In `full.html` | Code |
| --- | --- | --- | --- |
| Retro look | Putty case, LCD display, seven-segment digits, amber night display, IBM Plex Mono web font | Everywhere | Styles, and section 3 of the script |
| Four tabs | Timer, Sound, Journal, Setup | Bottom bar | `go()` in section 11 |
| Start, Pause, Stop and Skip keys | Four keys. Now one circle: tap to start, tap to stop | Timer tab | `startKey`, `stopKey`, `skipKey` |
| Pause | Holding a session and resuming it | Timer tab, Start key | `startKey` |
| Focus lengths | 30, 45, 60 and 90 minutes, and any typed length | Timer tab Focus key, Setup | `LENGTHS`, `pFocus` |
| Break settings | Typed short break, long break, long break after N sessions, round markers | Setup, Timer | `S.set.short`, `long`, `every` |
| Run on by itself | The next focus starting without a tap | Setup, Timer | `S.set.auto` |
| Subject key before a session | Choosing the subject first. It is now asked after the session | Timer tab | `kTag` |
| Subject list editing | Removing a subject, subject colours | Setup, Subjects | `tagEdit`, `addTag` |
| 84 recordings | Nature, Rain, Animals, Places, Urban, Transport, Things, Noise | Sound tab | `recordings.js`, `sounds/` |
| Mixing sounds | Several recordings and a tone at once | Sound tab | `applySound` |
| Tone generator | Any frequency from 1 to 20000 Hz, solfeggio presets, binaural beats from delta to gamma | Sound tab, Tone | `createTone` in `sounds.js` |
| Level sliders | Ambience level and tone level. Use the phone volume keys now | Sound tab | `ambVol`, `tVol` |
| Sound without a timer | Playing sound with no session running. Naad does this | Sound tab, Play sound | `soundOn`, `soundOff` |
| Only during focus | The switch that tied the sound to focus. It is now always so | Sound tab | `S.snd.focusOnly` |
| Beep and buzz | Three square beeps and a vibration at the end. Now one soft bowl | Setup, Beep | `beep()` |
| Notification | A system notification when a phase ended off screen | Automatic | `complete()` |
| Daily goal | Goal minutes, the goal bar, goal days | Journal, Setup | `S.set.goal` |
| 7 day chart | Minutes per day as bars | Journal | `journal()` |
| Session list | Every session with its time, and Remove | Journal, Sessions | `journal()` |
| 30 day view | By subject over 30 days. The main screen shows today and 7 days | Journal, By subject | `span` |
| Day or night switch | Forcing light or dark. The main screen follows the phone | Setup, Display | `applyTheme()` |
| Keep screen on switch | The switch itself. The main screen still obeys what is set here (on by default) | Setup | `S.set.awake` |
| Backup as text | Copy and paste backup | Setup, Backup | `bkCopy`, `bkPaste` |
| Install button | "Install on this phone". The browser menu still offers Install | Setup, App | `install` |
| A timer that survives a reload | A running timer was saved and carried on after the page closed | Automatic | `S.pomo.run` |

## Kept on the main screen

- One circle: tap to start, tap to stop, time left inside, the ring shows progress
- Focus for 25 or 50 minutes, then an automatic break of 5 or 10 minutes
- Three sounds from Naad 5.0.0: Focus, Gayatri, Rain
- One switch: Begin with Gayatri, 3 min
- A soft bowl at the end of focus and at the end of the break
- The journal: one tap after a session to say what it was, and a sheet with today, 7 days and all time by subject
- Backup and restore

## Bringing one thing back

The lists at the top of the script in `index.html` decide what is on the screen.

- A focus length: add the minutes to `MINS` and its break to `REST`.
- A sound: add a recipe to `MODES`. `tone: [carrier, beat]` is a binaural beat, `amb: [scene id, level]` is one background from `SCENES` in `naad.js`. A recorded background also needs its `.opus` file copied from Naad's `audio/` folder into `audio/` here.
- A longer or shorter Gayatri opening: change `OPENING`, the number of mantras.

Anything bigger, such as the 7 day chart or the session list, is easier to copy across from `full.html`.
