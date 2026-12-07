/* Scholarships Pakistan service worker — offline app shell only.
   Caches same-origin static assets so the installed app opens without a
   connection. NEVER caches cross-origin requests (Firebase Auth/Firestore,
   Google Analytics, AdSense, Google Fonts) — those always go to the network,
   so sign-in, saved data, analytics and ads are never served stale or broken
   by this worker. Navigation requests are network-first (deadlines change),
   falling back to the cached page when offline. */
var CACHE = 'sp-v1';
var SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'logo/favicon.svg',
  'logo/icon-192.png',
  'logo/icon-512.png',
  'logo/icon-maskable-192.png',
  'logo/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { /* shell cache is best-effort; the site works without it */ })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* Firebase, GA, AdSense, Fonts: network only */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () { return caches.match('index.html'); })
    );
    return;
  }
  event.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
