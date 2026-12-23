import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearBaseFicticia } from '../../tests/apoyo/baseFicticia'
import type { NewScan } from '../types/repositorio'
import { CLAVE_COLA, leerCola, sincronizarCola } from './colaSincronizacion'
import { obtenerRepositorio, repositorioParaSubir } from './repositorio'
import { registrarToken } from './tokenSesion'

vi.mock('./configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://base.example', supabaseAnon: 'prueba-ficticia' },
}))

const p = { product_name: 'Arroz ficticio', price: 2, quantity: 500, unit: 'g' as const }
const duelo: NewScan = { product_a: p, product_b: { ...p, price: 3 }, unit: 'g', winner: 'A', savings_percent: 33, source: 'manual' }
const alerta = { product_name: 'Café ficticio', category: 'despensa' as const, alert_type: 'oferta_falsa' as const, description: 'Reporte ficticio de prueba' }

type Red = 'bien' | 'sin red' | 'se pierde la respuesta' | 503 | 504 | 'sin sesión'
let red: Red
let base: ReturnType<typeof crearBaseFicticia>
let guardado: Map<string, string>

beforeEach(() => {
  red = 'bien'
  base = crearBaseFicticia()
  guardado = new Map()
  registrarToken(async () => 'token-ficticio')
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
    removeItem: (k: string) => void guardado.delete(k),
  })
  vi.stubGlobal('fetch', async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const pedido = new Request(entrada, init)
    const esPerfil = pedido.url.includes('/profiles')
    if (red === 'sin red') throw new TypeError('Failed to fetch')
    if (red === 503) return Response.json({ message: 'Service Unavailable' }, { status: 503 })
    if (red === 'sin sesión') return Response.json({ code: '42501', message: 'permission denied' }, { status: 401 })
    const r = base.responder(pedido.method, pedido.url, pedido.body ? await pedido.text() : null)
    if (red === 'se pierde la respuesta' && !esPerfil) throw new TypeError('Failed to fetch')
    if (red === 504 && !esPerfil) return Response.json({ message: 'Gateway Timeout' }, { status: 504 })
    return Response.json(r.json, { status: r.status })
  })
})
afterEach(() => { vi.unstubAllGlobals(); registrarToken(null) })

const subir = () => sincronizarCola(repositorioParaSubir())
const repo = () => obtenerRepositorio()

describe('el servidor guardó, pero la respuesta no llegó', () => {
  it.each(['se pierde la respuesta', 504] as const)('%s: al reconectar queda una sola comparación y la cola vacía', async (fallo) => {
    red = fallo
    const copia = await repo().guardarEscaneo(duelo)
    expect(base.filas('scans')).toHaveLength(1)
    expect(leerCola()).toHaveLength(1)
    red = 'bien'
    expect(await subir()).toBe(1)
    expect(base.filas('scans')).toHaveLength(1)
    expect(leerCola()).toEqual([])
    expect((await repo().listarEscaneos()).map((s) => s.id)).toEqual([copia.id])
  })

  it('tampoco se duplica si la respuesta se vuelve a perder al sincronizar', async () => {
    red = 'sin red'
    await repo().guardarEscaneo(duelo)
    red = 'se pierde la respuesta'
    expect(await subir()).toBe(0)
    expect(leerCola()).toHaveLength(1)
    red = 'bien'
    expect(await subir()).toBe(1)
    expect(base.filas('scans')).toHaveLength(1)
  })

  it('un reporte del Radar tampoco se duplica', async () => {
    red = 'se pierde la respuesta'
    await repo().reportarAlerta(alerta)
    red = 'bien'
    await subir()
    expect(base.filas('price_alerts')).toHaveLength(1)
  })

  it('si la persona la borra antes de sincronizar, no reaparece', async () => {
    red = 'se pierde la respuesta'
    await repo().guardarEscaneo(duelo)
    red = 'bien'
    const [fila] = await repo().listarEscaneos()
    await repo().eliminarEscaneo(fila?.id ?? '')
    await subir()
    expect(base.filas('scans')).toHaveLength(0)
    expect(leerCola()).toEqual([])
  })
})

describe('no se pierde nada', () => {
  it.each(['bien', 'sin red', 'se pierde la respuesta', 503] as const)('dos guardados idénticos siguen siendo dos (%s)', async (fallo) => {
    red = fallo
    await repo().guardarEscaneo(duelo)
    await repo().guardarEscaneo(duelo)
    red = 'bien'
    await subir()
    expect(base.filas('scans')).toHaveLength(2)
    expect(leerCola()).toEqual([])
  })

  it('lo guardado mientras se sincroniza también queda en la cola', async () => {
    red = 'sin red'
    await repo().guardarEscaneo(duelo)
    const subida = subir()
    await repo().guardarEscaneo(duelo)
    await subida
    expect(leerCola()).toHaveLength(2)
    red = 'bien'
    await subir()
    expect(base.filas('scans')).toHaveLength(2)
  })

  it('si la app se cierra a media subida, al volver no repite lo ya enviado', async () => {
    red = 'sin red'
    await repo().guardarEscaneo(duelo)
    await repo().guardarEscaneo(duelo)
    const colaAntes = guardado.get(CLAVE_COLA) ?? ''
    red = 'bien'
    await subir()
    guardado.set(CLAVE_COLA, colaAntes)
    await subir()
    expect(base.filas('scans')).toHaveLength(2)
  })

  it('un envío anterior sin identificador recibe uno antes de salir', async () => {
    guardado.set(CLAVE_COLA, JSON.stringify([{ id: 'vieja-1', creado: '2026-12-01T00:00:00Z', tipo: 'escaneo', datos: duelo }]))
    red = 'se pierde la respuesta'
    await subir()
    red = 'bien'
    await subir()
    expect(base.filas('scans')).toHaveLength(1)
  })

  it('sin sesión se conserva pendiente', async () => {
    red = 'sin red'
    await repo().guardarEscaneo(duelo)
    red = 'sin sesión'
    expect(await subir()).toBe(0)
    expect(leerCola()).toHaveLength(1)
  })
})
