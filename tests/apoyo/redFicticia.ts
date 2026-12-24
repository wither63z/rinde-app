import { vi } from 'vitest'
import { registrarDueno } from '../../src/services/duenoSesion'
import { registrarToken } from '../../src/services/tokenSesion'
import { crearBaseFicticia } from './baseFicticia'

export type Red = 'bien' | 'sin red' | 'se pierde la respuesta' | 503 | 504 | 'sin sesión'

/** Teléfono, red y servidor de mentira para pruebas unitarias. `antes` permite cambiar algo a mitad de un envío. */
export function crearRedFicticia() {
  const guardado = new Map<string, string>()
  const base = crearBaseFicticia()
  const mundo = { red: 'bien' as Red, base, guardado, antes: null as (() => void) | null, entrar, salir: () => entrar(null) }

  /** Cambia de cuenta como lo hace la app: primero el token y luego el dueño. */
  function entrar(quien: string | null) {
    registrarToken(quien ? async () => quien : null)
    registrarDueno(quien)
  }

  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
    removeItem: (k: string) => void guardado.delete(k),
  })
  vi.stubGlobal('fetch', async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const pedido = new Request(entrada, init)
    const esPerfil = pedido.url.includes('/profiles')
    if (mundo.red === 'sin red') throw new TypeError('Failed to fetch')
    if (mundo.red === 503) return Response.json({ message: 'Service Unavailable' }, { status: 503 })
    if (mundo.red === 'sin sesión') return Response.json({ code: '42501', message: 'permission denied' }, { status: 401 })
    // El token es el nombre de la cuenta; sin sesión llega la clave publicable.
    const firma = pedido.headers.get('authorization')?.slice(7)
    const r = base.responder(pedido.method, pedido.url, pedido.body ? await pedido.text() : null, firma?.endsWith('_demo') ? firma : null)
    if (esPerfil) { mundo.antes?.(); mundo.antes = null }
    if (mundo.red === 'se pierde la respuesta' && !esPerfil) throw new TypeError('Failed to fetch')
    if (mundo.red === 504 && !esPerfil) return Response.json({ message: 'Gateway Timeout' }, { status: 504 })
    return Response.json(r.json, { status: r.status })
  })
  return mundo
}
