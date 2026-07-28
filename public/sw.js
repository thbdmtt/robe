const CACHE_PREFIX = "robe-atlas";
const CACHE_NAME = `${CACHE_PREFIX}-v3`;
const APP_ROOT = new URL("./", self.registration.scope).pathname;
const scopedAsset = (name) => new URL(name, self.registration.scope).pathname;
const APP_SHELL = [
  APP_ROOT,
  scopedAsset("manifest.webmanifest"),
  scopedAsset("icon-192.png"),
  scopedAsset("icon-512.png"),
  scopedAsset("maskable-icon-512.png"),
  scopedAsset("apple-touch-icon.png"),
];

async function seedCache() {
  const cache = await caches.open(CACHE_NAME);
  const rootResponse = await fetch(APP_ROOT);
  const html = await rootResponse.clone().text();
  await cache.put(APP_ROOT, rootResponse);

  const discoveredUrls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => new URL(match[1], self.registration.scope))
    .filter((url) => url.origin === self.location.origin);
  const discoveredAssets = discoveredUrls.map((url) => url.pathname);

  await cache.addAll([...new Set([...APP_SHELL.slice(1), ...discoveredAssets])]);

  const fontAssets = [];
  for (const stylesheetUrl of discoveredUrls.filter((url) =>
    url.pathname.endsWith(".css"),
  )) {
    const stylesheet = await cache.match(stylesheetUrl.pathname);
    if (!stylesheet) continue;

    const css = await stylesheet.text();
    for (const match of css.matchAll(/url\(([^)]+)\)/g)) {
      const rawUrl = match[1].replace(/^['"]|['"]$/g, "");
      const assetUrl = new URL(rawUrl, stylesheetUrl);
      if (assetUrl.origin === self.location.origin) {
        fontAssets.push(assetUrl.pathname);
      }
    }
  }

  if (fontAssets.length > 0) {
    await cache.addAll([...new Set(fontAssets)]);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    seedCache().then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(APP_ROOT, copy));
          return response;
        })
        .catch(() => caches.match(APP_ROOT)),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    }),
  );
});
