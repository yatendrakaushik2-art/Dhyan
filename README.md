# Dhyan Focus Tree

A focus timer that grows one living tree. Every session adds a branch. Nothing dies.

Dhyan is an offline-first progressive web app (PWA) for long study sessions. Instead of planting a new tree each time and killing it when you leave, it keeps a single tree for life: every session you finish becomes a permanent branch, and the tree's shape is the record of your work.

No ads, no account, no tracking. All data stays on the phone.

## Features

| Area | What it does |
|---|---|
| Timer | Countdown from 5 to 180 minutes, with presets of 25, 45, 60, 90 and 120 |
| Stopwatch | Open-ended session; the branch grows for as long as you work |
| Subjects | Up to 12 subjects, each with its own leaf colour on the tree |
| Blooms | A session finished without leaving the app flowers at the tip of its branch |
| Honest record | Ending early still keeps a shorter branch. Under one minute records nothing |
| Breaks | A suggested break timer after each session |
| Journal | Today against your daily goal, the last 7 days, time by subject, and the last 40 sessions |
| Living sky | The scene follows the real clock: dawn, day, dusk and a starry night |
| Backup | Save a file or copy text; restore on any phone |
| Offline | Works with no connection after the first visit; installs as an app |

## How the tree works

- **One branch per session.** Longer sessions grow longer branches with more leaves.
- **Leaf colour** comes from the subject you studied.
- **A bloom** needs two things: the session ran to its end (or 10 minutes in stopwatch mode), and you did not leave the app for more than 20 seconds.
- **Stepping away** costs only the bloom. The branch still grows.
- **Growth stages** by total hours: Seedling, Sapling (1 h), Young tree (5 h), Grown tree (20 h), Old tree (60 h), Ancient tree (150 h).
- The tree is unique to you. Its shape comes from a random seed created on first run, so the same history always draws the same tree.

## Install

Open the app's link in Chrome on Android, then tap **Install** in the app, or the browser menu and "Add to Home screen". It then opens full screen like a native app and works offline.

## Your data

Everything is stored in the browser on your phone. That means:

- Nothing is sent anywhere.
- Clearing the browser's site data, or uninstalling, **deletes the tree**.
- The backup file is the only copy outside the phone. Settings > Backup saves `dhyan-backup-YYYY-MM-DD.json`; keep it in Google Drive under `App Backups/Dhyan`.
- The Journal reminds you when the last backup is more than 7 days old.

## Tech

Plain HTML, CSS and JavaScript in a single file. Canvas 2D for the tree, Web Audio for the chime, Wake Lock to keep the screen on, a service worker for offline use. No framework, no bundler, no dependencies. The only outside request is for two Google Fonts families.

## Repository layout

```
index.html              the whole app
sw.js                   service worker (offline cache)
manifest.webmanifest    install metadata
icon-192.png, icon-512.png
docs/ARCHITECTURE.md    how it is built and why
CHANGELOG.md            history
```

## Run locally

```bash
git clone https://github.com/yatendrakaushik2-art/Dhyan
cd Dhyan
python3 -m http.server 8000     # open http://localhost:8000
```

The service worker registers only over HTTPS, so offline behaviour and install are tested on the hosted site. Everything else works on `localhost`.

## Deploy

The repository root is the site. Host it on any static HTTPS host; there is nothing to build.

## Making changes

- Everything is in `index.html`. The script is split by comment headers: state, tree layout, drawing, session engine, journal, settings, backup.
- Session rules (minimum length, bloom conditions) are in `finish()` and `checkAway()`.
- Tree shape is in `layout()`. It is deterministic; changing its maths redraws every existing tree.
- If you change the saved data shape, keep `adopt()` able to read old data and old backups.
- Bump `CACHE` in `sw.js` when you want every phone to drop its cached copy.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before a larger change. History is in [CHANGELOG.md](CHANGELOG.md).

## Ownership

Private repository. Copyright Dr. Yatendra Kaushik. All rights reserved.
