const CACHE = "arco-3d-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request).then(resp => {
      const copy = resp.clone(); caches.open(CACHE).then(c => c.put(event.request, copy)); return resp;
    }).catch(() => caches.match("./index.html"))));
  } else if (url.hostname === "cdnjs.cloudflare.com" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request).then(resp => {
      if (resp && (resp.ok || resp.type === "opaque")) caches.open(CACHE).then(c => c.put(event.request, resp.clone()));
      return resp;
    })));
  }
});
