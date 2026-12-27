// Only this installation's public shell and Vite assets belong in Cache Storage.
// Classroom, live room and cloud requests must always reach the server.
const ROOT = new URL("./", self.location.href);
const CACHE = "forge-v3:" + ROOT.pathname;
const INDEX = new URL("index.html", ROOT).href;
const STATIC = [new URL("manifest.webmanifest", ROOT).href, new URL("icon.svg", ROOT).href];

function isAsset(url) {
  return url.startsWith(ROOT.href) && /^assets\/[\w.-]+-[\w-]+\.(js|css)$/.test(url.slice(ROOT.href.length));
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([INDEX, ...STATIC]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Older workers could have cached private GET responses.
    await Promise.all(["forge-v1", "forge-v2"].map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function cachedAsset(request) {
  const cache = await caches.open(CACHE).catch(() => null);
  // Module preload sends Origin whereas the first-visit warmup may omit it.
  // These allowlisted public files are identical for every same-origin request.
  const hit = await cache?.match(request, { ignoreVary: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (cache && response.ok && !response.redirected && !response.headers.get("cache-control")?.includes("no-store")) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

// The first page loaded before the worker took control. Use the browser's HTTP
// cache to save just the chunks already visited, including that first route.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache-visited" || !Array.isArray(event.data.urls)) return;
  const assets = event.data.urls.filter((url) => typeof url === "string" && isAsset(url));
  event.waitUntil(Promise.allSettled(assets.map((url) =>
    cachedAsset(new Request(url, { cache: "force-cache" })),
  )));
});

async function navigate(request) {
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected && !new URL(request.url).search &&
        response.headers.get("content-type")?.includes("text/html") &&
        !response.headers.get("cache-control")?.includes("no-store")) {
      const copy = response.clone();
      await caches.open(CACHE).then((cache) => cache.put(INDEX, copy)).catch(() => {});
    }
    return response;
  } catch (error) {
    const cached = await caches.match(INDEX, { cacheName: CACHE });
    if (!cached) throw error;
    return cached;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.cache === "no-store") return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin) return;
  if (request.mode === "navigate") {
    if (url.pathname === ROOT.pathname || url.pathname === ROOT.pathname + "index.html") {
      event.respondWith(navigate(request));
    }
  } else if (STATIC.includes(url.href) || isAsset(url.href)) {
    event.respondWith(cachedAsset(request));
  }
});
