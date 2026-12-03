'use strict';
const cacheName = 'ai-canvas-web-preview:3';
const assets = ['./', './index.html', './manifest.webmanifest', './pwa.js', './icon-192.png', './icon-512.png'];
const scope = self.registration.scope;
const allowed = new Set(assets.map(path => new URL(path, scope).href));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(assets.map(path => new Request(new URL(path, scope), { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('ai-canvas-web-preview:') && key !== cacheName) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !allowed.has(req.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(req, { cache: 'no-cache' });
      if (response.ok && new URL(response.url).origin === self.location.origin) {
        await cache.put(req, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(req)) || response;
    } catch {
      return (await cache.match(req)) || new Response('Offline', { status: 503 });
    }
  })());
});
