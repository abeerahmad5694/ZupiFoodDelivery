/* Zupi service worker — makes the app installable and fast on repeat visits.
   Strategy:
   - Static assets (_next/static, icons, logo): cache-first
   - Navigations: network-first, offline fallback to cached homepage shell
   - API / admin: always network (never cache personal data)            */
const CACHE = "zupi-v2";
const STATIC = ["/", "/manifest.webmanifest", "/zupi-logo.jpeg", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// ---- Web Push: new-order alerts even when the app is closed/backgrounded ----
self.addEventListener("push", event => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Zupi Admin";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: "zupi-new-order",
      renotify: true,
      data: { url: data.url || "/admin/orders" },
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin/orders";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ("focus" in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache API responses or admin pages (contain personal data)
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  // Static assets: cache-first
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/zupi-logo.jpeg" ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/logo.svg";

  if (isStatic) {
    event.respondWith(
      caches.match(req).then(cached =>
        cached ||
        fetch(req).then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
          return res;
        })
      )
    );
    return;
  }

  // Navigations: network-first with cached-homepage offline fallback
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("/").then(c => c || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } })))
    );
  }
});
