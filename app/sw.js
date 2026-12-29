// BUILD:2026-12-29 21:30
var C = 'labinv-shell-v152';
var ROOT = (function () {
  try { return new URL(self.registration.scope).pathname; } catch (e) { return '/lab-inventory/app/'; }
})();
var KEY = self.location.origin + ROOT + 'index.html';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('message', function (e) {
  if (e && e.data && (e.data === 'SKIP_WAITING' || e.data.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
    });
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request, u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  if (u.pathname.indexOf(ROOT) !== 0) return;
  var isDoc = req.mode === 'navigate' || /\.html?$/.test(u.pathname) || /\/$/.test(u.pathname);
  if (!isDoc) return;
  if (u.searchParams.has('vcheck')) return;

  // Network-first for index.html and start URL; fall back to cache only when the network fails
  e.respondWith((async function () {
    var c = await caches.open(C);
    try {
      var fr = await fetch(req, { cache: 'no-store' });
      if (fr && fr.ok) {
        c.put(KEY, fr.clone());
        return fr;
      }
    } catch (err) {}
    var hit = await c.match(KEY);
    if (hit) return hit;
    return fetch(req);
  })());
});
