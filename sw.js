// ARGUS Pocket: keep the page working offline. The page and the summary are always tried fresh first
// (no-store skips the browser's 10-minute HTTP cache, so a new Pocket version shows on the next open).
const C = "jarvis-pocket-v12";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./index.html", "./pocket-icon.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== "GET") return;
  e.respondWith(fetch(u.href, { cache: "no-store", credentials: "same-origin" }).then(r => {
    if (r.ok && !u.pathname.endsWith("data.enc")) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
