const V = "ml-v39";
const SHELL = ["./", "index.html", "style.css", "app.js", "data.json", "manifest.json", "icon.svg", "icon-192.png", "audio/index.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // data.json and audio/index.json: network first so updates show, cache as offline fallback
  if (/data\.json$|audio\/index\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => {
      const cp = r.clone();
      caches.open(V).then(c => c.put(req, cp));
      return r;
    }).catch(() => caches.match(req).then(r => r || Response.error())));
    return;
  }

  // audio: cache first, download once then play offline
  if (/\.(mp3|m4a)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      const cp = res.clone();
      caches.open(V).then(c => c.put(req, cp));
      return res;
    })));
    return;
  }

  // html / js / css: network first so a new version of the code always lands, cache as offline fallback
  if (req.mode === "navigate" || /\.(html|js|css)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => {
      const cp = r.clone();
      caches.open(V).then(c => c.put(req, cp));
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match("index.html").then(x => x || Response.error()))));
    return;
  }

  // everything else: cache first
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    const cp = res.clone();
    caches.open(V).then(c => c.put(req, cp));
    return res;
  })));
});
