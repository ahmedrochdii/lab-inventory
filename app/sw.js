// BUILD:2026-12-30 05:01
var C = 'labinv-shell-v156';
var ROOT = (function () {
  try { return new URL(self.registration.scope).pathname; } catch (e) { return '/lab-inventory/app/'; }
})();
var KEY = self.location.origin + ROOT + 'index.html';
var LANG_KEY = self.location.origin + ROOT + 'lang/en.json';

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(C).then(function (c) {
      return fetch(LANG_KEY, { cache: 'no-store' }).then(function (fr) {
        if (fr && fr.ok) return c.put(LANG_KEY, fr);
      }).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});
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
  var isLang = u.pathname === ROOT + 'lang/en.json';
  if (!isDoc && !isLang) return;
  if (isDoc && u.searchParams.has('vcheck')) return;

  var cacheKey = isLang ? LANG_KEY : KEY;

  // Network-first for index.html, start URL, and lang/en.json; fall back to cache when the network fails
  e.respondWith((async function () {
    var c = await caches.open(C);
    try {
      var fr = await fetch(req, { cache: 'no-store' });
      if (fr && fr.ok) {
        c.put(cacheKey, fr.clone());
        return fr;
      }
    } catch (err) {}
    var hit = await c.match(cacheKey);
    if (hit) return hit;
    return fetch(req);
  })());
});
