self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(VERSION)
      await c.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('academy-') && key !== VERSION) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (u.origin !== location.origin || e.request.method !== 'GET') return
  e.respondWith(
    (async () => {
      const cache = await caches.open(VERSION)
      const asset = u.pathname === '/' ? 'index.html' : u.pathname.slice(1)
      return (await cache.match(asset)) || fetch(e.request)
    })(),
  )
})
