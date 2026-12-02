// Minimal service worker: caches the app shell and shows offline.html when a page load fails.
// Bump CACHE when shipping changes so old caches are dropped.
const CACHE = 'chellaram-aqua-v3';
// Filled in at build time by scripts/inject-precache.js (all built JS, fonts, icons, pages).
const SHELL = /*PRECACHE*/[];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // Page loads: network first, fall back to cached shell, then the offline page.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('/', { ignoreSearch: true }).then((r) => r || caches.match('/offline.html')))
    );
    return;
  }

  // Static assets (hashed JS, fonts, icons): cache first, fill cache on miss.
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
