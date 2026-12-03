var C = 'labinv-shell-v1';
var ROOT = '/lab-inventory/app/';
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
  var fresh = u.search.indexOf('v=') >= 0;

  e.respondWith((async function () {
    var c = await caches.open(C);
    if (fresh) {
      try {
        var r = await fetch(req, { cache: 'no-store' });
        if (r && r.ok) c.put(KEY, r.clone());
        return r;
      } catch (err) {
        var h = await c.match(KEY);
        if (h) return h;
        throw err;
      }
    }
    var hit = await c.match(KEY);
    var net = fetch(req).then(function (r) {
      if (r && r.ok) c.put(KEY, r.clone());
      return r;
    }).catch(function () { return hit; });
    e.waitUntil(net);
    return hit || net;
  })());
});
