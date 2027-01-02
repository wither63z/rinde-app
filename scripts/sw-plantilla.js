// Service worker de Rinde (generado por scripts/instalable.mjs; no editar el de dist).
// Precarga la versión completa de la web para abrir Escáner, Manual y la lista sin internet.
// Solo guarda recursos públicos de esta versión: nunca /api, la APK, sesiones ni fotos.
// No usa skipWaiting: la versión nueva entra al cerrar Rinde, así no se pierde una comparación en curso.
const CACHE = 'rinde-web-__VERSION__'
const RECURSOS = new Set(__RECURSOS__)
const NAVEGACION = { '/': '/', '/index.html': '/', '/app': '/app/', '/app/': '/app/', '/app/index.html': '/app/' }

/** Baja un recurso completo. Falla si no es 2xx o si llega una página HTML en lugar del archivo (respuesta comodín del servidor). */
async function bajar(url) {
  const respuesta = await fetch(new Request(url, { cache: 'reload', credentials: 'omit' }))
  const esHtml = (respuesta.headers.get('content-type') ?? '').includes('text/html')
  if (!respuesta.ok || esHtml !== url.endsWith('/')) throw new Error('Recurso no válido: ' + url)
  const copia = respuesta.clone()
  await respuesta.arrayBuffer()
  return copia
}

/** Primero baja todo y solo entonces abre la caché: con mala señal no queda una versión a medias. */
async function precargar() {
  const urls = [...RECURSOS]
  const respuestas = await Promise.all(urls.map(bajar))
  const existia = await caches.has(CACHE)
  const cache = await caches.open(CACHE)
  try {
    await Promise.all(urls.map((url, i) => cache.put(url, respuestas[i])))
  } catch (error) {
    if (!existia) await caches.delete(CACHE)
    throw error
  }
}

const guardada = (ruta) => caches.match(ruta, { cacheName: CACHE })

/**
 * ¿La página pide solo archivos de esta versión? Una publicación nueva trae otros nombres de JS y CSS;
 * si su HTML se abre con este service worker y la red se cae, esos archivos no están guardados y queda en blanco.
 */
async function esDeEstaVersion(respuesta) {
  if (!respuesta.ok || !(respuesta.headers.get('content-type') ?? '').includes('text/html')) return true
  const html = await respuesta.clone().text()
  return [...html.matchAll(/(?:src|href)=["'](\/_expo\/static\/[^"'?#]+)["']/g)].every(([, ruta]) => RECURSOS.has(ruta))
}

/**
 * Páginas: primero la red, para ver la versión publicada. Sin red, con el servidor caído (5xx) o si la página
 * es de otra publicación, la copia de esta versión: así página y archivos siempre son de la misma.
 * La landing no espera: ahí no hay una comparación en curso y, con internet, se ve siempre lo último publicado.
 */
async function abrirPagina(peticion, pagina) {
  try {
    const respuesta = await fetch(peticion)
    if (respuesta.status < 500 && (pagina === '/' || (await esDeEstaVersion(respuesta)))) return respuesta
    return (await guardada(pagina)) ?? respuesta
  } catch {
    return (await guardada(pagina)) ?? Response.error()
  }
}

self.addEventListener('install', (evento) => evento.waitUntil(precargar()))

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
  if (pagina) return evento.respondWith(abrirPagina(peticion, pagina))
  if (!RECURSOS.has(url.pathname) || url.search) return
  evento.respondWith(guardada(url.pathname).then((copia) => copia ?? fetch(peticion)))
})
