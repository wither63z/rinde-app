// Service worker liviano de Rinde: abre Escáner y Manual sin internet.
// Navegación: primero la red, si falla la copia guardada. Archivos con hash, íconos y fuentes:
// primero la caché. Nunca toca /api, la APK ni otros dominios (Clerk, Supabase, Worker).
const CACHE = 'rinde-v1'
const BASE = ['/app/', '/manifest.webmanifest', '/icons/icono-192.png', '/icons/icono-512.png']

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})

function guardar(peticion, respuesta) {
  if (respuesta.ok && respuesta.type === 'basic') {
    const copia = respuesta.clone()
    void caches.open(CACHE).then((c) => c.put(peticion, copia))
  }
  return respuesta
}

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request
  const url = new URL(peticion.url)
  if (peticion.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/descargas/')) return
  if (peticion.mode === 'navigate') {
    evento.respondWith(fetch(peticion).then((r) => guardar(peticion, r)).catch(async () =>
      (await caches.match(peticion)) ?? (await caches.match('/app/')) ?? Response.error()))
    return
  }
  evento.respondWith(caches.match(peticion).then((guardada) =>
    guardada ?? fetch(peticion).then((r) => guardar(peticion, r))))
})
