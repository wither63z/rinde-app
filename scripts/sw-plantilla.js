// Service worker de Rinde (generado por scripts/instalable.mjs; no editar el de dist).
// Precarga la versión completa de la web para abrir Escáner, Manual y la lista sin internet.
// Solo guarda recursos públicos de esta versión: nunca /api, la APK, sesiones ni fotos.
// No usa skipWaiting: la versión nueva entra al cerrar Rinde, así no se pierde una comparación en curso.
const CACHE = 'rinde-web-__VERSION__'
const RECURSOS = new Set(__RECURSOS__)
const NAVEGACION = { '/': '/', '/index.html': '/', '/app': '/app/', '/app/': '/app/', '/app/index.html': '/app/' }

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) =>
    c.addAll([...RECURSOS].map((url) => new Request(url, { cache: 'reload', credentials: 'omit' })))))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k !== CACHE && k.startsWith('rinde-')).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request
  const url = new URL(peticion.url)
  if (peticion.method !== 'GET' || url.origin !== self.location.origin || peticion.headers.has('authorization')) return
  const pagina = peticion.mode === 'navigate' ? NAVEGACION[url.pathname] : undefined
  if (pagina) {
    // Páginas: primero la red (para ver la versión publicada), y si no hay red, la copia de esta versión.
    evento.respondWith(fetch(peticion).catch(async () => (await caches.match(pagina)) ?? Response.error()))
    return
  }
  if (!RECURSOS.has(url.pathname) || url.search) return
  evento.respondWith(caches.match(url.pathname).then((guardada) => guardada ?? fetch(peticion)))
})
