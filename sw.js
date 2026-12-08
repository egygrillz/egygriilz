/* ═══════════════════════════════════════════════════════════════════════════
 *  EGYGRILLZ — Progressive Web App Service Worker
 *  Network-first for HTML & JSON (fresh inventory/schedule always wins),
 *  stale-while-revalidate for JS/CSS, cache-first for immutable images/icons.
 *  Never caches internal staff tools, auth endpoints, or POST requests.
 * ═══════════════════════════════════════════════════════════════════════════ */
const CACHE_NAME = 'egygz-static-v1';
const IMAGE_CACHE = 'egygz-media-v1';
const MAX_MEDIA_ENTRIES = 120;

const PRECACHE_URLS = [
  '/',
  '/assets/site.css',
  '/assets/site-ui.js',
  '/assets/catalog.js',
  '/assets/catalog-page.js',
  '/assets/images/catalog.json',
  '/assets/optimized/logo_white-600.png',
  '/assets/optimized/logo_black-600.png',
  '/favicon.svg',
  '/404.html',
];

const BYPASS_PREFIXES = [
  '/editx',
  '/order-sheet',
  '/calculator',
  '/quotes',
  '/invoice',
  '/staff-panel-x7k2',
  '/egygz-client-intake',
  '/MTC',
  '/api/',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== IMAGE_CACHE)
          .map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      await Promise.all(keys.slice(0, keys.length - maxEntries).map((k) => cache.delete(k)));
    }
  } catch (_) {}
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS_PREFIXES.some((p) => url.pathname.startsWith(p))) return;

  // Never intercept large video range requests
  if (req.headers.has('range') || /\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return;

  // HTML navigations: network-first, fall back to cache, then 404.html
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/') || caches.match('/404.html'))),
    );
    return;
  }

  // Raster/vector images: cache-first with bounded LRU cache
  if (/\.(webp|jpe?g|png|svg|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(IMAGE_CACHE).then((c) => {
              c.put(req, copy);
              trimCache(IMAGE_CACHE, MAX_MEDIA_ENTRIES);
            });
          }
          return res;
        });
      }),
    );
    return;
  }

  // JS / CSS / JSON: stale-while-revalidate
  if (/\.(js|css|json|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const network = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        }),
      ),
    );
  }
});
