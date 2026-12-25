// Service worker mínimo: guarda la portada de la app y sus archivos para abrirla sin red.
// Solo se guarda la página « / » y /assets/ (con huella en el nombre): los datos de un árbol son privados y cambian.
// main.jsx lo registra con ?v=<huella del build>: cada versión estrena caché y borra las anteriores.
const CACHE = `linaje-${new URL(self.location.href).searchParams.get('v') || 'dev'}`
const SHELL = ['/manifest.webmanifest', '/icon-192.png', '/icon-512.png']

async function precache() {
  const cache = await caches.open(CACHE)
  const page = await fetch('/', { cache: 'no-store' })
  if (!page.ok) throw new Error(`page ${page.status}`)
  const html = await page.clone().text()
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1])
  await cache.addAll([...SHELL, ...assets])
  await cache.put('/', page)
}

async function dropOldCaches() {
  const keys = await caches.keys()
  await Promise.all(keys.filter((key) => key.startsWith('linaje-') && key !== CACHE).map((key) => caches.delete(key)))
}

async function store(key, response) {
  const cache = await caches.open(CACHE)
  await cache.put(key, response)
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(dropOldCaches().then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // /arbre/<slug> lleva el nombre del árbol en la página, y un 502 no es la app
          if (response.ok && url.pathname === '/') event.waitUntil(store('/', response.clone()))
          return response
        })
        .catch(async () => (await caches.match('/')) || Response.error()),
    )
    return
  }

  if (!url.pathname.startsWith('/assets/') && !SHELL.includes(url.pathname)) return
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) event.waitUntil(store(request, response.clone()))
      return response
    })),
  )
})
