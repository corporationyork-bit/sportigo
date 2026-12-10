const V = "sportigo-v3";
const A = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(V)
      .then((c) => c.addAll(A))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;

  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;

  const isHome = u.pathname.endsWith("/") || u.pathname.endsWith("/index.html") || u.pathname.endsWith("index.html");

  if (r.mode === "navigate") {
    e.respondWith(
      fetch(r)
        .then((x) => {
          if (isHome && x.ok) {
            const cp = x.clone();
            caches.open(V).then((c) => c.put(u.origin + u.pathname, cp));
          }
          return x;
        })
        .catch(() =>
          caches.match(r, { ignoreSearch: true })
            .then((m) => m || caches.match("index.html", { ignoreSearch: true }))
        )
    );
    return;
  }

  e.respondWith(
    caches.match(r, { ignoreSearch: true })
      .then((m) => m || fetch(r).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(V).then((c) => c.put(r, copy));
        }
        return res;
      }))
  );
});
