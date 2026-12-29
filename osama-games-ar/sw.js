/* ألعاب أسامة — أوفلاين: بيجيب من الشبكة الأول، ولو مفيش نت بيرجع للنسخة المخزنة */
var V = 'osama-games-v1';
var CORE = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/baa/", "/count-match/", "/count-pick/", "/count-shapes/", "/count-two-groups/", "/count-units/", "/count/", "/cup-handle/", "/fill/", "/fold-dot/", "/garden-border/", "/letters/", "/mirror-side/", "/mirror/", "/missing/", "/numbers-shapes/", "/numbers/", "/odd/", "/opposites/", "/patterns/", "/perimeter-or-area/", "/puzzle/", "/quarter-turn/", "/same-area/", "/same-perimeter/", "/sentence/", "/shape-pick/", "/shape-puzzle/", "/shape-row/", "/shapes-pattern/", "/story/", "/story2/", "/wheel-star/", "/where-shape/", "/wings/"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return c.addAll(CORE).catch(function () {});
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') { return; }
  if (new URL(req.url).origin !== self.location.origin) { return; }
  e.respondWith(
    fetch(req).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('/'); });
    })
  );
});
