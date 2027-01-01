// Offline support for students on an unreliable or expensive connection.
//
// The rule here: never serve a stale page when the network is working, and
// never show nothing when it is not. Pages use network first with a cache
// fallback, so a student on signal always gets the current entry rules. Build
// assets are content hashed by Next, so those are cache first and cost nothing
// to serve from disk.
//
// The API is deliberately not cached. A cached career result would be a result
// computed against rules that may since have changed, and this platform's whole
// claim is that it does not show a student a rule it cannot stand behind.

const VERSION = 'skyline-2027-01-01';
const SHELL = \`\${VERSION}-shell\`;
const ASSETS = \`\${VERSION}-assets\`;
const PAGES = ['/', '/careers', '/concours', '/about'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // One failure must not abandon the whole install, so each page is added on
    // its own and a miss is tolerated.
    await Promise.all(PAGES.map(async path => {
      try { await cache.add(new Request(path, { cache: 'reload' })); } catch (err) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isAsset(url) {
  return url.pathname.startsWith('/_next/static/')
    || /\.(png|jpe?g|svg|webp|ico|woff2?)$/.test(url.pathname)
    || url.pathname === '/manifest.webmanifest';
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // A career result is never served from a cache. If the network is down the
  // page computes the result itself from the rules in its own bundle.
  if (url.pathname.startsWith('/api/')) return;

  if (isAsset(url)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(ASSETS);
        cache.put(request, response.clone());
      }
      return response;
    })());
    return;
  }

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(SHELL);
          cache.put(request, response.clone());
        }
        return response;
      } catch (err) {
        const cached = await caches.match(request) || await caches.match('/');
        if (cached) return cached;
        return new Response(
          '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
          + '<title>Offline</title><body style="font-family:system-ui;background:#F8F6F1;color:#0E7C8A;padding:32px;line-height:1.6">'
          + '<h1 style="font-size:20px">You are offline</h1>'
          + '<p>Open this page once while you have a connection and it will work without one afterwards.</p>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
        );
      }
    })());
  }
});
