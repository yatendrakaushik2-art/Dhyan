/*
 * Dhyan service worker: makes the app installable and usable offline.
 *
 * Strategy
 *   - The page itself (navigation requests): network first, so a new release
 *     shows up on the next open. Falls back to the cached copy when offline.
 *   - Recordings (sounds/**.mp3 and .wav): cache first, never refreshed. They are kept in
 *     their own cache, AUDIO, so a release does not throw away what the phone has
 *     already downloaded. A recording is stored the first time it is played.
 *   - Everything else (sounds.js, recordings.js, icons, manifest, fonts): cache
 *     first, refreshed in the background.
 *
 * Releasing: bump CACHE whenever a file in SHELL changes its name or is removed.
 * Bump AUDIO only if an existing recording is replaced by different audio under the same name.
 */
const CACHE = 'dhyan-v7';
const AUDIO = 'dhyan-audio-v1';
const SHELL = ['./', './index.html', './sounds.js', './recordings.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  if (/\/sounds\/.+\.(mp3|wav)$/.test(new URL(req.url).pathname)) {
    e.respondWith(
      caches.open(AUDIO).then(async (cache) => {
        const hit = await cache.match(req.url);
        if (hit) return hit;
        const res = await fetch(req.url);
        if (res.status === 200) cache.put(req.url, res.clone());
        return res;
      })
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const keep = (res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      };
      if (req.mode === 'navigate') {
        try {
          return keep(await fetch(req));
        } catch (err) {
          return (await cache.match(req)) || (await cache.match('./index.html'));
        }
      }
      const hit = await cache.match(req);
      const fresh = fetch(req).then(keep).catch(() => hit);
      return hit || fresh;
    })
  );
});
