# Changelog

All notable changes to Dhyan are recorded here, newest first.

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
