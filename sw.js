/*
 * Dhyan service worker: makes the app installable and usable offline.
 *
 * Strategy
 *   - Recordings (audio/ for v5.html, sounds/ for full.html): cache first, in their own
 *     cache. A recording is fetched once and never again. Bumping SHELL does not throw them away.
 *     The rain recording is also fetched at install, so Rain works offline from the first day.
 *   - Everything else on this site: network first, so a new release shows at once,
 *     with the cached copy as the fallback when offline.
 *   - Other sites (the font full.html uses): cache first.
 *
 * Releasing: bump SHELL on every release, and the ?v= on naad.js in v5.html if naad.js changed.
 * Bump AUDIO only if an existing recording is replaced by different audio under the same name.
 */
const SHELL = 'dhyan-v9';
const AUDIO = 'dhyan-audio-v1';
const FILES = ['./', './index.html', './v5.html', './naad.js', './full.html', './sounds.js', './recordings.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const RAIN = './audio/rain.opus';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(FILES))
      .then(() => caches.open(AUDIO).then(async (c) => { if (!(await c.match(RAIN))) await c.add(RAIN); }).catch(() => {}))   // a failed recording must not block the install
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === self.location.origin;

  if (own && (url.pathname.includes('/audio/') || /\/sounds\/.+\.(mp3|wav)$/.test(url.pathname))) {
    e.respondWith(caches.open(AUDIO).then(async (cache) => {
      const hit = await cache.match(req.url);
      if (hit) return hit;
      const res = await fetch(req.url);
      if (res.status === 200) cache.put(req.url, res.clone());
      return res;
    }));
    return;
  }

  e.respondWith(caches.open(SHELL).then(async (cache) => {
    const keep = (res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; };
    if (own) {
      try { return keep(await fetch(req.url, { cache: 'no-cache' })); }   // ask the server every time, so the browser's own cache cannot serve an old release
      catch (err) { return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./index.html')); }
    }
    return (await cache.match(req)) || keep(await fetch(req));
  }));
});
