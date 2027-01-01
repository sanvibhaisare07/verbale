const cacheName = "verbale-v2-BUILD_VERSION";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const page = await fetch("/", { cache: "reload" });
      if (!page.ok) throw Error("Shell unavailable");
      const html = await page.clone().text();
      const assets = [
        ...new Set(
          Array.from(
            html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g),
            (m) => m[1].replaceAll("&amp;", "&"),
          ),
        ),
      ];
      await cache.addAll([
        "/course.json",
        "/quotations.json",
        "/sources.html",
        "/wordnet-license.txt",
        "/ipa-license.txt",
        ...assets,
      ]);
      await cache.put("/", page);
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("verbale-v2-") && name !== cacheName)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== location.origin ||
    url.searchParams.has("_rsc")
  )
    return;
  if (url.pathname === "/" && req.mode === "navigate") {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match("/")) || fetch(req)),
    );
    return;
  }
  if (
    !url.pathname.startsWith("/_next/static/") &&
    ![
      "/course.json",
      "/quotations.json",
      "/sources.html",
      "/wordnet-license.txt",
      "/ipa-license.txt",
    ].includes(url.pathname)
  )
    return;
  event.respondWith(
    (async () => {
      const c = await caches.open(cacheName);
      const hit = await c.match(req);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok) await c.put(req, response.clone());
      return response;
    })(),
  );
});
