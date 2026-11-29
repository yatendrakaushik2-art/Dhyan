# Changelog

All notable changes to Dhyan are recorded here, newest first.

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
