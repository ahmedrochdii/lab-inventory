// BUILD:2026-12-28 08:45
var C = 'labinv-shell-v116';
var ROOT = (function () {
  try { return new URL(self.registration.scope).pathname; } catch (e) { return '/lab-inventory/app/'; }
})();
var KEY = self.location.origin + ROOT + 'index.html';

self.addEventListener('install', function () { self.skipWaiting(); });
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

  e.respondWith((async function () {
    var c = await caches.open(C);
    var hit = await c.match(KEY);
    var net = fetch(req, { cache: 'no-store' }).then(function (r) {
      if (r && r.ok) c.put(KEY, r.clone());
      return r;
    });
    // Explicit reload from "New version available" banner: fetch fresh and update cache
    if (u.searchParams.has('fresh')) {
      try {
        var fr = await net;
        if (fr && fr.ok) return fr;
      } catch (err) {}
      if (hit) return hit;
    }
    // Stale-while-revalidate: open immediately from cache and refresh in the background
    if (hit) {
      e.waitUntil(net.catch(function () {}));
      return hit;
    }
    return net;
  })());
});
