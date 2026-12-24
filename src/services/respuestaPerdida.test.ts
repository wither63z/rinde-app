import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearRedFicticia } from '../../tests/apoyo/redFicticia'
import type { NewScan } from '../types/repositorio'
import { CLAVE_COLA, leerCola, sincronizarCola } from './colaSincronizacion'
import { obtenerRepositorio, repositorioParaSubir } from './repositorio'

vi.mock('./configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://base.example', supabaseAnon: 'prueba-ficticia' },
}))

const p = { product_name: 'Arroz ficticio', price: 2, quantity: 500, unit: 'g' as const }
const duelo: NewScan = { product_a: p, product_b: { ...p, price: 3 }, unit: 'g', winner: 'A', savings_percent: 33, source: 'manual' }
const alerta = { product_name: 'Café ficticio', category: 'despensa' as const, alert_type: 'oferta_falsa' as const, description: 'Reporte ficticio de prueba' }

let mundo: ReturnType<typeof crearRedFicticia>
beforeEach(() => { mundo = crearRedFicticia(); mundo.entrar('ana_demo') })
afterEach(() => { mundo.salir(); vi.unstubAllGlobals() })

const subir = () => sincronizarCola(repositorioParaSubir())
const repo = () => obtenerRepositorio()

describe('el servidor guardó, pero la respuesta no llegó', () => {
  it.each(['se pierde la respuesta', 504] as const)('%s: al reconectar queda una sola comparación y la cola vacía', async (fallo) => {
    mundo.red = fallo
    const copia = await repo().guardarEscaneo(duelo)
    expect(mundo.base.filas('scans')).toHaveLength(1)
    expect(leerCola()).toHaveLength(1)
    mundo.red = 'bien'
    expect(await subir()).toBe(1)
    expect(mundo.base.filas('scans')).toHaveLength(1)
    expect(leerCola()).toEqual([])
    expect((await repo().listarEscaneos()).map((s) => s.id)).toEqual([copia.id])
  })

  it('tampoco se duplica si la respuesta se vuelve a perder al sincronizar', async () => {
    mundo.red = 'sin red'
    await repo().guardarEscaneo(duelo)
    mundo.red = 'se pierde la respuesta'
    expect(await subir()).toBe(0)
    expect(leerCola()).toHaveLength(1)
    mundo.red = 'bien'
    expect(await subir()).toBe(1)
    expect(mundo.base.filas('scans')).toHaveLength(1)
  })

  it('un reporte del Radar tampoco se duplica', async () => {
    mundo.red = 'se pierde la respuesta'
    await repo().reportarAlerta(alerta)
    mundo.red = 'bien'
    await subir()
    expect(mundo.base.filas('price_alerts')).toHaveLength(1)
  })

  it('si la persona la borra antes de sincronizar, no reaparece', async () => {
    mundo.red = 'se pierde la respuesta'
    await repo().guardarEscaneo(duelo)
    mundo.red = 'bien'
    const [fila] = await repo().listarEscaneos()
    await repo().eliminarEscaneo(fila?.id ?? '')
    await subir()
    expect(mundo.base.filas('scans')).toHaveLength(0)
    expect(leerCola()).toEqual([])
  })
})

describe('no se pierde nada', () => {
  it.each(['bien', 'sin red', 'se pierde la respuesta', 503] as const)('dos guardados idénticos siguen siendo dos (%s)', async (fallo) => {
    mundo.red = fallo
    await repo().guardarEscaneo(duelo)
    await repo().guardarEscaneo(duelo)
    mundo.red = 'bien'
    await subir()
    expect(mundo.base.filas('scans')).toHaveLength(2)
    expect(leerCola()).toEqual([])
  })

  it('lo guardado mientras se sincroniza también queda en la cola', async () => {
    mundo.red = 'sin red'
    await repo().guardarEscaneo(duelo)
    const subida = subir()
    await repo().guardarEscaneo(duelo)
    await subida
    expect(leerCola()).toHaveLength(2)
    mundo.red = 'bien'
    await subir()
    expect(mundo.base.filas('scans')).toHaveLength(2)
  })

  it('si la app se cierra a media subida, al volver no repite lo ya enviado', async () => {
    mundo.red = 'sin red'
    await repo().guardarEscaneo(duelo)
    await repo().guardarEscaneo(duelo)
    const colaAntes = mundo.guardado.get(CLAVE_COLA) ?? ''
    mundo.red = 'bien'
    await subir()
    mundo.guardado.set(CLAVE_COLA, colaAntes)
    await subir()
    expect(mundo.base.filas('scans')).toHaveLength(2)
  })

  it('sin sesión se conserva pendiente', async () => {
    mundo.red = 'sin red'
    await repo().guardarEscaneo(duelo)
    mundo.red = 'sin sesión'
    expect(await subir()).toBe(0)
    expect(leerCola()).toHaveLength(1)
  })
})
