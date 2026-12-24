// Always ask GitHub Pages for the latest files.
// Pages tells the browser to keep every file for 10 minutes (Cache-Control: max-age=600).
// A request with cache: 'no-cache' revalidates with the server instead: cheap 304 when
// nothing changed, fresh file when something changed.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Cross-origin files (the Phaser CDN) are left to the browser cache.
  event.respondWith(fetch(request, { cache: 'no-cache' }));
});
