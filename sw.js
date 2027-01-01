const APP_VERSION = '0.18.0.0';
const CACHE_NAME = `sheetflow-v${APP_VERSION}`;

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './styles.css',
  './app.js',
  './src/config/sheetSchema.js',
  './src/google-auth.js',
  './src/sheets-client.js',
  './src/domain.js',
  './src/store.js',
  './src/sync.js',
  './src/sync-coordinator.js',
  './src/calculator.js',
  './src/gestures-and-motion.js',
  './src/tags-and-templates.js',
  './src/analytics.js',
  './src/views/optics-and-gestures.js',
  './src/views/ledger-view.js',
  './src/views/analytics-view.js',
  './src/views/budget-view.js',
  './src/views/search-view.js',
  './src/views/settings-view.js',
  './src/views/editor-view.js',
  './src/views/queue-view.js',
  './src/views/templates-view.js',
  './src/views/modals-view.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/logo-paper-light.png',
  './icons/logo-paper-dark.png',
  './icons/logo-glass-flat.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        PRECACHE_ASSETS.map(async (asset) => {
          const response = await fetch(new Request(asset, { cache: 'reload' }));
          if (!response || !response.ok) {
            throw new Error(`Precache failed for ${asset}: ${response?.status}`);
          }
          await cache.put(asset, response);
        }),
      ),
    ),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  const matchScoped = (req) =>
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(req, { ignoreSearch: true }))
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }));

  if (request.mode === 'navigate') {
    event.respondWith(
      matchScoped(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => matchScoped(new URL('./index.html', self.registration.scope)));
      }),
    );
    return;
  }

  event.respondWith(
    matchScoped(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => Response.error());
    }),
  );
});
