# Architecture

## Shape

A static, single-page progressive web app. All markup, styles and logic live in `index.html`, wrapped in one IIFE in strict mode. There is no server, no build step, no framework and no dependency to install. The only network request the app makes at runtime is for two Google Fonts families; everything else is local.

| File | Role |
|---|---|
| `index.html` | The whole app: three views (Tree, Journal, Settings), canvas renderer, session engine, backup |
| `sw.js` | Service worker: offline cache |
| `manifest.webmanifest`, `icon-*.png` | Install metadata (standalone, portrait) |

## State

One object, `S`, serialised as JSON under the `localStorage` key `dhyan.v1`. `save()` is called after every mutation.

```
S = {
  v: 1,
  seed,            // 32-bit integer; fixes the shape of this user's tree forever
  born,            // first-run timestamp
  sessions: [ { id, t, m, tag, h, full, steady } ],
  tags:     [ { n, h } ],        // subject name and leaf hue, 1 to 12 entries
  tag,                           // currently selected subject
  set: { goal, bloom, sound, awake, dur, mode },
  active,                        // the running session, or null
  lastBackup
}
```

Session fields: `t` start time, `m` minutes (one decimal), `h` leaf hue copied from the subject at the time, `full` (ran to the end), `steady` (never left the app).

Loading (`load` and `adopt`):

- Reads `dhyan.v1`, falling back to the legacy key `akshay.v1` from before the rename.
- `adopt()` merges saved data over a fresh default object, so new settings get defaults and malformed sessions are dropped. Any schema change must stay compatible with this merge, or bump `v` and migrate here.
- If `localStorage` throws (private mode, storage blocked), `memOnly` is set and Settings shows a warning that nothing will persist.

## Session engine

A session is described entirely by timestamps in `S.active` (`t0`, `paused`, `pAt`). `elapsed()` derives the time from the clock, never from counting ticks, so the result stays correct when the browser throttles or suspends the page. `tick()` runs every 500 ms only to refresh the display and detect the end.

Rules, all in `finish()`:

| Rule | Value |
|---|---|
| Minimum recorded session | 1 minute |
| Timer mode `full` | only when the countdown ends naturally |
| Stopwatch mode `full` | 10 minutes or more |
| `steady` lost | app hidden for more than 20 s while running and not paused |
| Bloom | `full` and `steady`, with the bloom setting on |
| End early | needs a second tap within 3.5 s |
| Discard | offered during the first 2 minutes only |

Because `S.active` is persisted, a session survives the page being closed and resumes on the next open.

Side effects on completion: a three-note chime (C5, E5, G5 from Web Audio oscillators), vibration, and a notification through the service worker if the page is hidden and permission was granted. These need the page to still be alive; the recorded time does not.

The Screen Wake Lock is requested while a session runs (setting `awake`) and re-requested when the page becomes visible again.

## Tree generation

`layout(sessions, seed)` is a pure function. The same seed and the same session list always produce the same tree, so the tree is never stored, only recomputed.

- `rng()` is a mulberry32 generator. Each branch gets its own stream seeded from `seed` and its index, so adding a session never reshapes earlier branches.
- Overall size follows `g = log2(1 + totalMinutes / 60)`. Trunk height and width grow with `g`, so the tree keeps growing but more slowly as hours add up.
- Each session is one quadratic Bézier branch. The first four attach to the trunk; later ones attach to a random existing branch up to depth 3. Length scales with the square root of the session length, capped at 180 minutes.
- Leaves: 3 to 22 per branch by duration, 55% of that for a session that was not `full`. Hue comes from the subject.
- Blooms: 1 to 4 flowers at the tip of a `full` and `steady` branch.
- The function also returns the bounding box used by `fitOf()` to scale the tree into the canvas.

## Rendering

Two canvases:

- `base` (offscreen): sky, ground, stars and moon at night, and every finished branch. Redrawn only by `rebuild()` (resize, new session, sky change).
- `cv` (visible): each `frame()` copies `base` and draws the live "ghost" branch for the running session, grown to the current progress with a pulsing tip.

`skyAt(hour)` returns the palette for dawn (04:30), day (06:30), dusk (16:30) and night (19:00). The CSS theme follows it through `data-sky` on the root element.

Device pixel ratio is capped at 2.5 to keep large canvases cheap on phones.

## Backup format

```json
{ "app": "dhyan", "version": 1, "exported": "<ISO date>", "data": { ...S, "active": null } }
```

Exported as a file (`dhyan-backup-YYYY-MM-DD.json`) or as text on the clipboard. Restore accepts a file or pasted text, validates through `adopt()`, shows what it will replace and asks for confirmation. Backups from the old name (`"app": "akshay"`) are accepted.

## Offline (sw.js)

- Cache name `dhyan-v1`. The app shell is cached on install.
- Every GET is served stale-while-revalidate: the cached copy at once, a fresh copy fetched in the background. A deployed change therefore appears on the second open.
- Old caches are deleted on activate when the cache name changes. Bump `CACHE` to force every phone onto a clean cache.
- The worker is registered only over HTTPS.

## Known limits

- Data lives in one browser on one phone. Clearing site data deletes the tree; the backup file is the only copy elsewhere.
- No sync between devices.
- The finish chime and notification depend on the browser keeping the page alive in the background.
