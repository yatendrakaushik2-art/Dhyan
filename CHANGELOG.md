# Changelog

All notable changes to Dhyan are recorded here, newest first.

## 6.0.0 (2026-12-01)

A timer app that looks like a flip clock. No sound.

### Added
- Flip cards: every number is a split-flap card. The top half folds down and the new number lands. Drawn in CSS, with the system font.
- Clock: 12 or 24 hour, seconds on or off, date on or off, keep screen on.
- Timer: presets from 1 to 90 minutes, any length typed as hours, minutes and seconds (up to 99:59:59), pause and resume, +1 min, the time it will end.
- Pomodoro: focus, break, long break after every Nth focus, all four numbers adjustable, skip, reset, round markers, and "Run on by itself".
- Stopwatch: start, stop, resume, laps with lap time and total, hundredths of a second.
- Tap the cards to hide everything but the clock. Tap again to bring the controls back.
- A dot beside a tab name shows that something is running there. A timer that ends while another tab is showing comes to the front.
- Running timers survive a reload or the app being closed, as they did before 5.0.0.

### Changed
- When a timer or a Pomodoro phase ends the cards blink and the phone vibrates. There is no sound. If the app is off screen and notifications are allowed, a notification is shown.
- A finished Pomodoro focus is still written to the journal (`dhyan.v1`), under the subject used last. Stopping a focus after at least a minute saves the minutes done.
- The 5.0.0 screen is kept unchanged as `v5.html`. `full.html`, `naad.js`, `audio/`, `sounds.js`, `recordings.js` and `sounds/` are unchanged.
- Timer state saves under a new key, `dhyan.t6`.
- Service worker cache `dhyan-v9`, which now holds `v5.html`.

### Removed from the main screen
- All sound, the Gayatri opening, the one circle, the journal question and sheet, backup and restore. See `REMOVED.md`.

### Tested
- Headless Chrome, light and dark, 88 checks: the flip structure and animation, every clock option, timer presets, typed lengths, pause, +1 min, reload while running, the end alert, a full Pomodoro cycle with the journal, run on by itself, skip, reset, stopwatch laps and hours, small and landscape screens, and that no audio object is ever created. `v5.html` and `full.html` still open on the same journal.

### Honest limits
- With no sound, a timer cannot wake a sleeping phone. The alert is seen only while the screen is on, so "Keep screen on" is on by default. The time is still exact when the phone is woken.

## 5.0.0 (2026-12-01)

One circle. Tap it and study. The retro look is gone, and the choices are down to three sounds, two lengths and one switch, which hide while a session runs. The sounds are Naad 5.0.0's.

### Added
- Focus sound: a 40 Hz binaural beat, 340 Hz in the left ear and 380 Hz in the right, over soft brown noise. Earphones needed.
- Gayatri sound: a tanpura on Sa (138.59 Hz) and a guide voice an octave up on the three Vedic accents (anudatta 8/9, udatta 1, svarita 16/15 of Sa). The mantra is on screen with the line being sung lit, and each mantra is counted.
- Rain sound: the rain recording from Naad (`audio/rain.opus`). No earphones needed.
- "Begin with Gayatri, 3 min", on by default. A session opens with eight mantras (3 min 11 s), then the tanpura rings on for 3 s under the chosen sound while that sound fades in, and the focus timer starts.
- An automatic break after each focus: 5 min after 25, 10 min after 50.
- A soft bowl on Sa at the end of focus and at the end of the break.
- The journal question. After a session the screen asks "What did you study?" with the recent subjects as one-tap answers and a box for a new one. Nothing is asked before a session.
- Back up opens the phone's share sheet with the backup file, so it can go straight to Drive. Where the browser cannot share a file it is saved to Downloads, as before.
- `naad.js`: a byte-for-byte copy of `sounds.js` from Naad 5.0.0.
- `REMOVED.md`: what left the main screen and where it lives.

### Changed
- `index.html` is rewritten in a plain clean style with the system font. No web font is loaded. Light and dark follow the phone.
- The 4.2.0 app is kept unchanged as `full.html`. `sounds.js`, `recordings.js` and `sounds/` are unchanged.
- The journal keeps its storage key (`dhyan.v1`) and shape, so every earlier session and every old backup still works, and `full.html` reads the same data. The new screen adds one key to it, `min`.
- A subject shown in the journal sheet counts every saved session, finished or stopped early.
- Service worker: cache `dhyan-v8`. Files on this site are now fetched network first, so a release shows on the next open. The rain recording is cached at install.

### Removed from the main screen
- Tabs, pause and skip, four focus lengths, break settings, 84 recordings and mixing, the tone generator, level sliders, the beep, the daily goal, the 7 day chart, the session list and more. See `REMOVED.md`. All of it still works in `full.html`.

### Tested
- Headless Chrome, light and dark, 120 checks: timer to the end, both breaks, stopping early, the journal question and sheet, backup and restore, each sound measured at the output, the full Gayatri opening run in real time, and `full.html` reading the same journal.
- The Focus tone rendered offline at 48 kHz and counted over 6 s: 340.00 Hz left, 380.00 Hz right, both ears at the same level.

### Honest limits
- The Gayatri pitch line and its accent marks are Naad 5.0.0's, unchanged. No text fixes the Gayatri to a frequency: the accents are relative to the reciter's own Sa, and 138.59 Hz is a common choice, not a prescribed one. The marks were written from the commonly printed accented text and not checked against a recording.
- The mantra is shown on screen without the accent marks. The marks stay in `SCORE`, where the voice reads them.
- A session no longer survives the page being closed or reloaded. Minutes are saved when focus ends or is stopped.
- Sharing a backup file to Drive was not tested on a phone, only the Downloads path.

## 4.2.0 (2026-11-30)

Recordings only.

### Added
- Noise group: Brown, Pink and White noise as recordings from the Moodist library, replacing the synthesised ones.

### Changed
- The Sound tab has one Ambience section, and every sound in it is a recording (84 in eight groups).
- Loudness trims may now go down to 0.15 (was 0.5), so the loudest recordings (temple, noise) match the rest.
- Service worker cache v7. Recordings may now be `.wav` as well as `.mp3`.

### Removed
- The sixteen synthesised ambient sounds. A saved mix that used them loses those entries. `sounds.js` is unchanged, because Naad shares it.

## 4.1.0 (2026-11-30)

Recorded sounds.

### Added
- Recordings on the Sound tab: 81 recorded sounds in seven groups (Nature, Rain, Animals, Places, Urban, Transport, Things), from the [Moodist](https://github.com/remvze/moodist) sound library. They mix with the synthesised Ambience sounds and the tone.
- `recordings.js`: the list of recordings, their loudness trims and the player.
- `sounds/`: the mp3 files and `CREDITS.md` with their licences.
- A recording downloads when first played and is then kept for offline use in its own cache (`dhyan-audio-v1`), which releases do not clear.

### Changed
- Service worker cache v6.
- The repository is now about 100 MB. The installed app is unchanged in size until recordings are played.

## 4.0.0 (2026-11-30)

A plain Pomodoro timer. The trees, the forest, the dog and all artwork are gone.

### Added
- Pomodoro cycle: focus, short break, long break after every fourth focus, with all four lengths adjustable and an option to run on by itself.
- Retro display: seven-segment digits drawn in SVG, progress blocks, round markers. Putty case by day, amber backlight at night, with a manual switch.
- Sound tab: sixteen synthesised ambient sounds that can be mixed (Rain, Thunderstorm, River, Ocean waves, Waterfall, Wind, Early morning, Late night, Jungle, Cafe, Fireplace, Fan, Train, Brown, Pink and White noise), and the core of the Naad app: any frequency, solfeggio presets, binaural beats.
- "Only during focus": the sound mix follows the timer.
- `sounds.js`, a sound engine shared with the Naad repository.
- Journal: sessions today, and for each subject how many times and how long it was studied over 7 days, 30 days or all time.

### Changed
- Stop saves the minutes done. Skip moves to the next phase.
- Backup `version` is now 3. Older backups still restore, and old sessions stay in the journal.
- Service worker cache v5.

### Removed
- Grow and Forest screens, the scene renderer, every painting and cut-out, `docs/ART.md`, `tools/cut_art.py`.
- The steady rule and away detection.

## 3.1.1 (2026-11-30)

### Changed
- The Grow screen no longer shows a tree before a session. Only the dog sits on the path, in the wind. The tree appears when a seed is planted.
- Leaves and petals blow across the empty meadow so the wind is visible.

### Removed
- Preview tree and tap-the-tree-to-change-kind.

## 3.1.0 (2026-11-30)

Declutter. One thing per screen.

### Changed
- The Grow screen now shows only the tree, the time and one button, on the empty meadow. The planted trees moved to their own Forest tab.
- Before a session the Grow screen shows the tree you are about to grow, at the size the chosen length will give. Tap it to change its kind.
- Two rows of chips became three pills (tree, subject, mode). Each steps to its next value when tapped.
- The growing tree is 30% larger.
- After a session, "See it in your forest" opens the Forest tab, the tree flies in, and it can be moved until you leave the tab.
- The dog stays beside the tree on the Grow screen and wanders only in the forest.
- Four tabs: Grow, Forest, Journal, Settings.

## 3.0.0 (2026-11-30)

Back to trees, with the loop that makes a focus app work: grow one thing, plant it, watch the forest fill.

### Added
- Four kinds of tree to choose from: Neem, Gulmohar, Amaltas, Banyan.
- Continuous growth through the session: sprout, sapling, young tree, then the chosen tree getting larger every second.
- A meadow that becomes the forest. Finished trees are carried to their place, and a tap chooses the spot.
- Wind: the painted grass moves in strips, big trees bend in slices from a rooted trunk, far trees lean.
- Leaves and petals clipped from each tree's own crown, shed by steady trees, by the growing tree and when a tree is tapped.
- Touch: tap a tree to shake it, tap the grass to call the dog, swipe for a gust of wind.
- Depth sorting, so the dog walks in front of and behind trees.
- Cloud shadows by day, fireflies by night, warm band of light at dawn and dusk.
- Session fields `k` (kind), `g` (growth), `tm` (sized-for minutes), `px`, `py` (chosen spot).

### Changed
- Paintings: a meadow by day and by night replaces the ghat.
- Stopping early now plants whatever has grown, at that size.
- Icon and wording throughout: trees and forest instead of lamps and river.

### Removed
- The river ghat, lamps, marigold rings, lanterns, boat, lotus and flags, with their art.

## 2.2.0 (2026-11-30)

Refinement pass after the first run on a real phone.

### Fixed
- The moon was drawn at a fixed height and landed on the water when the sky was short. It now sits above its painted reflection and is hidden if the sky has no room.
- Subjects carried over from 1.x were all shades of green, so every flag was green. They are given distinct colours once, on load.

### Changed
- The clock now floats on the scene over the river, with glass minus and plus buttons. The control sheet is two rows (mode and subjects, then the start button), so much more of the painting shows.
- Timer or stopwatch is chosen with the first chip in the row.
- Flags use a fixed festive palette with a shaded fold and a hem, instead of flat subject colours.
- Lamps cast a soft contact shadow so they sit on the stone.

## 2.1.0 (2026-11-30)

Painted artwork.

### Added
- Three gouache paintings of the ghat (morning, evening, night), cross-faded by the real clock.
- Painted pieces: clay lamp, brass bowl lamp, tall lamp, flame, marigold ring, floating lamp, sky lantern, rowing boat, lotus, and the dog in four poses.
- Water that moves: the painted river slides in thin strips.
- Drifting lotus flowers. Marigold ring that fills in as a session runs.
- `docs/ART.md` and `tools/cut_art.py`.

### Changed
- The control sheet is shorter so the scene gets more room. Tap the clock to step through 25, 45, 60, 90 and 120 minutes.
- Service worker caches the art. Cache bumped to v3.

### Removed
- All code-drawn scenery (sky gradient, skyline, steps, lamps, dog, boat, clouds, reeds).

## 2.0.0 (2026-11-30)

Complete redesign. The tree is gone.

### Added
- New concept: a river ghat. Each session lights a lamp. Today's lamps stand on the steps, earlier days float on the river.
- Living scene: real-clock sky with sun, moon, blinking stars, shooting stars, drifting clouds, birds, fireflies, a passing boat, wind in the flags, reeds and flames, moving water with reflections.
- A white dog that sits beside the lamp during a session, wanders by day and sleeps at night.
- Three lamp kinds by session length, marigold petals for an undisturbed session, sky lanterns for goal days.
- Touch: tap a lamp for its session, tap the water for ripples, tap the dog.
- Study day boundary at 4 am.
- "How the river works" legend in Settings.
- `CHANGELOG.md` and a full `README.md`.

### Changed
- Whole interface redrawn: edge to edge scene, control sheet rising over it, new colours and icon.
- Setting `bloom` renamed to `steady` (migrated automatically).
- Subject colours widened from greens to the full colour wheel.
- Service worker now fetches the page network-first so releases arrive on the next open.
- Backup `version` is now 2. Version 1 backups still restore.

### Removed
- The procedural tree and its growth stages.

## 1.0.1 (2026-11-30)
- Renamed the app from Akshay to Dhyan. Old saved data and old backups are read automatically.

## 1.0.0 (2026-11-30)
- First version: focus timer and stopwatch that grew one procedural tree, journal, subjects, backup and restore, offline install.
