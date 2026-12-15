// BUILD:2026-12-15 15:52
var C = 'labinv-shell-v33';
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

function timeout(ms, fallback) {
  return new Promise(function (res) { setTimeout(function () { res(fallback); }, ms); });
}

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
    // fresh page when the network answers quickly, saved copy when it does not
    var race = await Promise.race([
      net.catch(function () { return null; }),
      timeout(3500, null)
    ]);
    if (race && race.ok) return race;
    if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
    return net;
  })());
});
