/* sw.js — service worker لمصمم المنازل: يخلي التطبيق يفتح أوفلاين ويتثبت على الشاشة */
var CACHE = 'one-design-v1';
var SHELL = [
  './', './index.html',
  './arch-db.js', './patterns.js', './layout.js', './export.js', './app.js', './logo.js',
  './plot-draw.js', './plot-link.js', './one.js', './cut/engine.js', './pdf-font.ttf',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './rooms/index.html', './rooms/three.min.js',
  './cut/index.html', './cut/app.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // بنحمّل كل ملف لوحده: ملف ناقص مايفشّلش التثبيت كله
      return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  // التنقل: الشبكة الأول، ولو مفيش نت نرجع النسخة المحفوظة
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match(req).then(function (m) { return m || caches.match('./index.html'); });
      })
    );
    return;
  }

  // الملفات: المحفوظ الأول وبنحدّثه في الخلفية
  e.respondWith(
    caches.match(req).then(function (m) {
      if (m) {
        fetch(req).then(function (res) {
          if (res && res.ok) caches.open(CACHE).then(function (c) { c.put(req, res); }).catch(function () {});
        }).catch(function () {});
        return m;
      }
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      });
    })
  );
});
