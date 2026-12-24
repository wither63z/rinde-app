import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearRedFicticia } from '../../tests/apoyo/redFicticia'
import type { Scan } from '../types/repositorio'
import { CLAVE_LOCAL } from './repositorioMock'
import { obtenerRepositorio } from './repositorio'
import { registrarToken, tokenSesion } from './tokenSesion'

vi.mock('./configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://base.example', supabaseAnon: 'prueba-ficticia' },
}))

/** Historial de cada cuenta ante fallos pasajeros de red. Cuentas, base y datos 100 % ficticios. */
const duelo = (id: string, nombre: string): Scan => ({
  id, created_at: '2026-12-20T10:00:00Z', unit: 'g', winner: 'A', savings_percent: 10, source: 'manual',
  product_a: { product_name: nombre, price: 2, quantity: 500, unit: 'g' },
  product_b: { product_name: 'Otro Demo', price: 3, quantity: 500, unit: 'g' },
})

let mundo: ReturnType<typeof crearRedFicticia>
beforeEach(() => {
  mundo = crearRedFicticia()
  // Copias de cada cuenta en el mismo teléfono.
  mundo.guardado.set(`${CLAVE_LOCAL}:ana_demo`, JSON.stringify({ scans: [duelo('ana-local', 'Arroz de Ana')], alerts: [] }))
  mundo.guardado.set(`${CLAVE_LOCAL}:beto_demo`, JSON.stringify({ scans: [duelo('beto-local', 'Café de Beto')], alerts: [] }))
  mundo.entrar('ana_demo')
})
afterEach(() => { mundo.salir(); vi.unstubAllGlobals() })

/** La librería reintenta las lecturas fallidas unos segundos: el reloj se adelanta. */
async function historial(): Promise<Scan[]> {
  vi.useFakeTimers()
  try {
    const lista = obtenerRepositorio().listarEscaneos()
    const resultado = lista.then((v) => ({ ok: true as const, v }), (e: unknown) => ({ ok: false as const, e }))
    await vi.runAllTimersAsync()
    const r = await resultado
    if (!r.ok) throw r.e
    return r.v
  } finally {
    vi.useRealTimers()
  }
}
const ids = (lista: Scan[]) => lista.map((s) => s.id)

describe('fallo pasajero de red con la sesión de Ana', () => {
  it('sin red, Ana ve su copia del teléfono y no la de Beto', async () => {
    mundo.red = 'sin red'
    expect(ids(await historial())).toEqual(['ana-local'])
  })

  it('con el servidor caído (503) no aparece nada de Beto, y al volver el servidor se recupera lo de Ana', async () => {
    await obtenerRepositorio().guardarEscaneo(duelo('ana-servidor', 'Arroz de Ana'))
    mundo.red = 503
    const caido = await historial().catch(() => null)
    expect(caido === null || !ids(caido).includes('beto-local')).toBe(true)
    mundo.red = 'bien'
    expect(ids(await historial())).toContain('ana-servidor')
  })

  it('si la cuenta cambia a Beto mientras falla la lectura de Ana, la respuesta no trae lo de Beto', async () => {
    const real = globalThis.fetch
    vi.stubGlobal('fetch', async (entrada: RequestInfo | URL, init?: RequestInit) => {
      if (String(entrada instanceof Request ? entrada.url : entrada).includes('/rest/v1/scans') && mundo.red === 'bien') {
        mundo.entrar('beto_demo')
        mundo.red = 'sin red'
      }
      return real(entrada, init)
    })
    const lista = await historial().catch(() => [])
    expect(ids(lista)).not.toContain('beto-local')
  })
})

describe('pedir el token falla', () => {
  it('si pedir el token también falla por red, Ana ve su copia y no un historial vacío', async () => {
    mundo.red = 'sin red'
    registrarToken(async () => { throw new TypeError('Failed to fetch') })
    expect(ids(await historial())).toEqual(['ana-local'])
  })

  it('un fallo que no es de red sigue contando como sin sesión', async () => {
    registrarToken(async () => { throw new Error('sesión vencida') })
    await expect(tokenSesion()).resolves.toBeNull()
  })
})
