/* لوحة إسلام — أوفلاين. النسخة بتتغير مع كل بناء. */
var V = "20261219103651";
var C = "tb-" + V;
var SHELL = ["./", "./index.html", "./dashboard.html", "./dash-instinct.html",
             "./dash-compare.html", "./pulse.html", "./data.json",
             "./manifest.json", "./manifest-dash.json", "./manifest-dinst.json", "./manifest-pulse.json",
             "./pwa.js",
             "./icon-board-192.png", "./icon-board-512.png", "./icon-board-maskable.png", "./apple-board.png",
             "./icon-dash-192.png", "./icon-dash-512.png", "./icon-dash-maskable.png", "./apple-dash.png",
             "./icon-pulse-192.png", "./icon-pulse-512.png", "./icon-pulse-maskable.png", "./apple-pulse.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: "reload" })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== C; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function key(url) { return new Request(url.origin + url.pathname); }

function put(req, res) {
  if (res && res.ok && res.type !== "opaque") {
    var copy = res.clone();
    caches.open(C).then(function (c) { c.put(req, copy); });
  }
  return res;
}

function networkFirst(req, fallbackPath) {
  return fetch(req).then(function (r) { return put(req, r); })
    .catch(function () {
      return caches.match(req).then(function (m) {
        if (m) return m;
        var u = new URL(req.url);
        return caches.match(key(u)).then(function (m2) {
          if (m2) return m2;
          if (fallbackPath) return caches.match(fallbackPath);
        });
      }).then(function (m) {
        return m || new Response("أوفلاين", {
          status: 503, headers: { "Content-Type": "text/plain;charset=utf-8" }
        });
      });
    });
}

function cacheFirst(req) {
  return caches.match(req).then(function (m) {
    if (m) return m;
    var u = new URL(req.url);
    return caches.match(key(u)).then(function (m2) {
      if (m2) return m2;
      return fetch(req).then(function (r) { return put(req, r); });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;           /* ntfy وغيره يعدي عادي */
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "./index.html")); return; }
  if (/\/data\.json$/.test(u.pathname)) { e.respondWith(networkFirst(req)); return; }
  e.respondWith(cacheFirst(req));
});
