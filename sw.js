"use strict";
/* RAMZ offline cache. Bump VERSION whenever the app files change. */
const VERSION = "ramz-20261212-10";
const PREFIX = "ramz-offline-";
const CACHE = PREFIX + VERSION;
const SCOPE = self.registration.scope;
const url = (path) => new URL(path, SCOPE).href;

const SHELL = [
  "./", "index.html", "style.css?v=10", "engine.js?v=10", "viz.js?v=10", "ocr.js?v=10",
  "app.js?v=10", "pwa.js?v=10", "eval_results.json", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "icons/favicon-32.png", "icons/ramz.svg",
  "fonts/MontserratArabic-Regular.ttf", "fonts/MontserratArabic-Bold.ttf", "fonts/ElMessiri-Regular.ttf",
];

const CODE = /\.(?:js|mjs|wasm|traineddata|gz|css)$/;
const MODELS = /\/tessdata\/|\/vendor\/tesseract\//;

async function keep(cache, path) {
  const href = new URL(path, SCOPE).href;
  const response = await fetch(href);
  if (!response || !response.ok) return;
  const type = response.headers.get("content-type") || "";
  // A missing file must never be stored as the site's HTML page.
  if (CODE.test(new URL(href).pathname) && /text\/html/i.test(type)) return;
  await cache.put(href, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Only the small shell is downloaded up front. The passport models are
    // large (about 18 MB) and are fetched lazily on the first image reading,
    // then kept for offline use. This keeps the first visit fast and avoids
    // two copies of the same model competing for a phone's connection.
    await Promise.allSettled(SHELL.map((path) => keep(cache, url(path))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if ((key.startsWith(PREFIX) || key.startsWith("ramz-")) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const sameOrigin = new URL(event.request.url).origin === self.location.origin;
  if (!sameOrigin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === "navigate") {
      try {
        const fresh = await fetch(event.request);
        if (fresh && fresh.ok) cache.put(event.request, fresh.clone()).catch(() => {});
        return fresh;
      } catch (_) {
        return (await cache.match(url("./"))) || (await cache.match(url("index.html"))) || Response.error();
      }
    }

    const path = new URL(event.request.url).pathname;
    const hit = await cache.match(event.request, { ignoreSearch: true });
    // The engine and its models never change inside one release, so reuse the
    // saved copy and avoid downloading 18 MB again on every page load. If the
    // saved copy is somehow the HTML page, ignore it and fetch the real file.
    if (MODELS.test(path) && hit && !/text\/html/i.test(hit.headers.get("content-type") || "")) return hit;

    try {
      const fresh = await fetch(event.request);
      const type = fresh.headers.get("content-type") || "";
      const htmlForAsset = CODE.test(path) && /text\/html/i.test(type);
      if (fresh.ok && !htmlForAsset) cache.put(event.request, fresh.clone()).catch(() => {});
      if (!fresh.ok && hit) return hit;
      return fresh;
    } catch (_) {
      return hit || Response.error();
    }
  })());
});
