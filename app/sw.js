// BUILD:2026-12-30 17:40
var C = 'labinv-shell-v159';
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

// Speed: the shell is served straight from the cache once it is there, so the app opens
// without waiting for the 226 KB document to come down the phone line. Freshness is kept
// by the build-stamp check in the page (build.txt): it shows the update bar, and the
// reload it triggers goes to the network and replaces the cached copy. Every deploy also
// ships a new cache name, so the first open after a deploy starts from the network.
self.addEventListener('fetch', function (e) {
  var req = e.request, u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  if (u.pathname.indexOf(ROOT) !== 0) return;
  var isDoc = (req.mode === 'navigate' || /\.html?$/.test(u.pathname) || /\/$/.test(u.pathname)) &&
              (u.pathname === ROOT || u.pathname === ROOT + 'index.html');
  var isLang = u.pathname === ROOT + 'lang/en.json';
  if (!isDoc && !isLang) return;
  var cacheKey = isLang ? LANG_KEY : KEY;

  // A forced refresh (the update bar's reload, or an explicit ?v= link) must go to the
  // network and take the cached copy with it, or the next open would serve the old build.
  if (u.searchParams.has('fresh') || u.searchParams.has('v')) {
    var forced = fetch(req, { cache: 'no-store' }).then(function (fr) {
      if (fr && fr.ok) {
        caches.open(C).then(function (c) { return c.put(cacheKey, fr.clone()); }).catch(function () {});
      }
      return fr;
    });
    e.waitUntil(forced.catch(function () {}));
    e.respondWith(forced.catch(function () {
      return caches.match(cacheKey).then(function (h) { return h || fetch(req); });
    }));
    return;
  }
  // The version check reads the document directly; leave it alone.
  if (u.searchParams.has('vcheck')) return;

  var cacheP = caches.open(C);
  var netP = fetch(req, { cache: 'no-store' }).then(function (fr) {
    if (fr && fr.ok) {
      cacheP.then(function (c) { return c.put(cacheKey, fr.clone()); }).catch(function () {});
    }
    return fr;
  });
  netP.catch(function () {});
  e.respondWith(cacheP.then(function (c) {
    return c.match(cacheKey);
  }).then(function (hit) {
    if (hit) return hit;
    return netP.catch(function () {
      return cacheP.then(function (c) { return c.match(cacheKey); }).then(function (h) {
        return h || fetch(req);
      });
    });
  }));
});
