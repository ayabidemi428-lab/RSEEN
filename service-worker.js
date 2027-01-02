const CACHE_NAME = "rseen-shell-v157";
const APP_SHELL = ["/", "/index.html", "/verify.html", "/styles.css?v=rseen-professional-sidebar-v157", "/app.js?v=rseen-professional-sidebar-v157", "/manifest.json", "/assets/file_000000004b0091f4beb0df8a21e93c12.png?v=rseen-official-logo-20270101", "/assets/classroom-illustration.svg" , "/assets/file_000000005c4891f4be5e1d3ed83db0ab.png?v=rseen-welcome-hero-2027-v4", "/assets/rseen-graduation-hero.svg?v=rseen-welcome-fallback-2027-v4"];
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("install", event => {
  event.waitUntil((async () => { const cache = await caches.open(CACHE_NAME); await Promise.allSettled(APP_SHELL.map(url => cache.add(url))); await self.skipWaiting(); })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => { const keys = await caches.keys(); await Promise.all(keys.filter(key => key.startsWith("rseen-shell-") && key !== CACHE_NAME).map(key => caches.delete(key))); await self.clients.claim(); const clients = await self.clients.matchAll({type:"window",includeUncontrolled:true}); clients.forEach(client => client.postMessage({type:"RSEEN_APP_UPDATED"})); })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  // Always try the live deployment first so old installed copies cannot keep showing stale login screens.
  event.respondWith(fetch(request).then(response => {
    if (response.ok && !request.url.includes("service-worker.js")) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request).then(cached => cached || caches.match("/index.html"))));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const client of list) { if ("focus" in client) { client.navigate(target); return client.focus(); } }
    return self.clients.openWindow(target);
  }));
});
