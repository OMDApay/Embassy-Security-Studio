const CACHE_NAME = "embassy-security-studio-v2";
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./manus-routes.json",
  "/manus-storage/public/async-images/olTQ2uIXxB03wqoW3juDgm/image-1.webp",
  "/manus-storage/public/async-images/olTQ2uIXxB03wqoW3juDgm/image-2.webp",
  "./src/styles.css",
  "./src/content.js",
  "./src/dictionary.js",
  "./src/app.js",
  ...Array.from({ length: 30 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return [`./audio/question-${number}.wav`, `./audio/answer-${number}.wav`];
  }).flat()
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (let start = 0; start < CORE_FILES.length; start += 10) {
      const chunk = CORE_FILES.slice(start, start + 10);
      await Promise.allSettled(chunk.map(asset => cache.add(asset)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("embassy-security-studio-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: false });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && (request.destination === "audio" || request.destination === "image" || request.destination === "style" || request.destination === "script" || url.pathname.endsWith(".json") || url.pathname.endsWith(".webmanifest"))) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (request.mode === "navigate") {
        const fallback = await caches.match("./index.html");
        if (fallback) return fallback;
      }
      return new Response("Offline: this item is not cached yet.", { status: 503, statusText: "Offline" });
    }
  })());
});
