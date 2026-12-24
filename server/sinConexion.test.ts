import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { prepararInstalacion } from '../scripts/instalable.mjs'

const ORIGEN = 'https://rinde.demo'
let dir = ''
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'rinde-sw-'))
  mkdirSync(join(dir, 'app'))
  mkdirSync(join(dir, 'icons'))
  for (const f of ['index.html', 'app/index.html', 'icons/icono-48.png', 'Rinde.apk']) writeFileSync(join(dir, f), f)
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

/** Navegador mínimo: ejecuta el sw.js generado con cachés en memoria y la red que indique cada prueba. */
function navegador(red: (ruta: string) => Response, alGuardar = () => {}) {
  prepararInstalacion(dir)
  const cajas = new Map<string, Map<string, Response>>()
  const caches = {
    has: async (k: string) => cajas.has(k),
    keys: async () => [...cajas.keys()],
    delete: async (k: string) => cajas.delete(k),
    open: async (k: string) => {
      const caja = cajas.get(k) ?? new Map<string, Response>()
      cajas.set(k, caja)
      return { put: async (ruta: string, r: Response) => { alGuardar(); caja.set(ruta, r) } }
    },
    match: async (ruta: string, { cacheName }: { cacheName: string }) => cajas.get(cacheName)?.get(ruta)?.clone(),
  }
  const oyentes: Record<string, (e: unknown) => void> = {}
  const self = { addEventListener: (t: string, f: (e: unknown) => void) => { oyentes[t] = f }, location: { origin: ORIGEN }, clients: { claim: async () => {} } }
  const pedir = async (p: { url: string }) => red(p.url.replace(ORIGEN, ''))
  class Peticion { url: string; constructor(ruta: string) { this.url = ORIGEN + ruta } }
  new Function('self', 'caches', 'fetch', 'Request', readFileSync(join(dir, 'sw.js'), 'utf8'))(self, caches, pedir, Peticion)
  const emitir = async (tipo: string, datos: object = {}) => {
    let espera: Promise<unknown> | undefined
    const anotar = (p: Promise<unknown>) => { espera = p }
    oyentes[tipo]?.({ ...datos, waitUntil: anotar, respondWith: anotar })
    return espera
  }
  const abrir = (ruta: string, mode = 'navigate') =>
    emitir('fetch', { request: { url: ORIGEN + ruta, method: 'GET', mode, headers: new Headers() } }) as Promise<Response | undefined>
  return { cajas, emitir, abrir }
}

const sirve = (ruta: string) => new Response('red ' + ruta, { headers: { 'content-type': ruta.endsWith('/') ? 'text/html; charset=utf-8' : 'image/png' } })

describe('preparar la instalación', () => {
  it('precarga páginas y estáticos, nunca la APK', () => {
    expect(prepararInstalacion(dir)).toBe(3)
    const sw = readFileSync(join(dir, 'sw.js'), 'utf8')
    expect(sw).toContain('["/","/app/","/icons/icono-48.png"]')
    expect(sw).not.toContain('Rinde.apk')
  })
  it.each(['index.html', 'app/index.html'])('falla si falta %s', (pagina) => {
    rmSync(join(dir, pagina))
    expect(() => prepararInstalacion(dir)).toThrow(`Falta ${pagina}`)
  })
})

describe('service worker', () => {
  it('sin red abre la copia guardada; una ruta ajena no se toca', async () => {
    let conRed = true
    const n = navegador((ruta) => { if (!conRed) throw new TypeError('Failed to fetch'); return sirve(ruta) })
    await n.emitir('install')
    conRed = false
    expect(await (await n.abrir('/app'))?.text()).toBe('red /app/')
    expect(await (await n.abrir('/icons/icono-48.png', 'no-cors'))?.text()).toBe('red /icons/icono-48.png')
    expect(await n.abrir('/api/gemini/scan', 'cors')).toBeUndefined()
  })
  it('servidor caído: copia guardada; un 404 se muestra tal cual', async () => {
    let estado = 200
    const n = navegador((ruta) => (estado === 200 ? sirve(ruta) : new Response('fallo', { status: estado })))
    await n.emitir('install')
    estado = 503
    expect(await (await n.abrir('/app/'))?.text()).toBe('red /app/')
    estado = 404
    expect((await n.abrir('/app/'))?.status).toBe(404)
  })
  it('una página de otra publicación no se mezcla con los archivos de esta versión', async () => {
    mkdirSync(join(dir, '_expo/static/js/web'), { recursive: true })
    writeFileSync(join(dir, '_expo/static/js/web/entry-a.js'), 'a')
    const pagina = (v: string) => `<script src="/_expo/static/js/web/entry-${v}.js" defer></script>`
    let version = 'a'
    const n = navegador((ruta) => ruta.endsWith('/')
      ? new Response(pagina(version), { headers: { 'content-type': 'text/html' } })
      : new Response('js', { headers: { 'content-type': 'text/javascript' } }))
    await n.emitir('install')
    expect(await (await n.abrir('/app/'))?.text()).toBe(pagina('a'))
    version = 'b'
    // La página B pediría entry-b.js, que esta versión no guardó: abre la copia de A, entera.
    expect(await (await n.abrir('/app/'))?.text()).toBe(pagina('a'))
  })
  it.each([
    ['un recurso falla', () => new Response('', { status: 500 })],
    ['llega HTML en lugar del archivo', () => new Response('<html>', { headers: { 'content-type': 'text/html' } })],
  ])('si %s no abre ninguna caché', async (_, malo) => {
    const n = navegador((ruta) => (ruta.endsWith('.png') ? malo() : sirve(ruta)))
    await expect(n.emitir('install')).rejects.toThrow('Recurso no válido')
    expect(n.cajas.size).toBe(0)
  })
  it('si no hay espacio borra la caché nueva y conserva la anterior', async () => {
    const lleno = vi.fn(() => { throw new Error('QuotaExceededError') })
    const n = navegador(sirve, lleno)
    n.cajas.set('rinde-web-anterior', new Map())
    await expect(n.emitir('install')).rejects.toThrow('QuotaExceededError')
    expect([...n.cajas.keys()]).toEqual(['rinde-web-anterior'])
  })
  it('al activarse borra versiones viejas de Rinde y nada más', async () => {
    const n = navegador(sirve)
    await n.emitir('install')
    n.cajas.set('rinde-web-anterior', new Map()).set('otra-app', new Map())
    await n.emitir('activate')
    expect([...n.cajas.keys()].filter((k) => !k.startsWith('rinde-web-') || k === 'rinde-web-anterior')).toEqual(['otra-app'])
    expect(n.cajas.size).toBe(2)
  })
})
