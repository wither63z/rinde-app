import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearRedFicticia } from '../../tests/apoyo/redFicticia'
import type { NewScan } from '../types/repositorio'
import { CLAVE_COLA, estadoCola, leerCola, sincronizarCola } from './colaSincronizacion'
import { CLAVE_DUENO, duenoActual, registrarDueno } from './duenoSesion'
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

/** Sin red, la librería reintenta las lecturas unos 7 s: el reloj se adelanta. */
async function historial() {
  vi.useFakeTimers()
  try {
    const lista = repo().listarEscaneos()
    await vi.runAllTimersAsync()
    return await lista
  } finally {
    vi.useRealTimers()
  }
}
const repo = () => obtenerRepositorio()
const subir = () => sincronizarCola(repositorioParaSubir())
const autores = () => mundo.base.filas('scans').map((f) => f.user_id)
async function guardarSinRed(veces = 1) {
  mundo.red = 'sin red'
  for (let i = 0; i < veces; i++) await repo().guardarEscaneo(duelo)
}

describe('sin dueño', () => {
  it.each([['invitado', { dueno: null }], ['de una versión anterior', {}]])('lo %s se conserva y no se asigna a nadie', async (_caso, extra) => {
    mundo.guardado.set(CLAVE_COLA, JSON.stringify([{ id: 'vieja-1', creado: '2026-12-01T00:00:00Z', tipo: 'escaneo', datos: duelo, ...extra }]))
    for (const cuenta of ['ana_demo', 'beto_demo', null]) {
      mundo.entrar(cuenta)
      expect(await subir()).toBe(0)
      expect(estadoCola().pendientes).toBe(0)
    }
    expect(autores()).toEqual([])
    expect(leerCola()).toHaveLength(1)
  })

  it('el invitado guarda, ve y borra en el teléfono también con red, sin avisos de pendiente', async () => {
    mundo.salir()
    const { id } = await repo().guardarEscaneo(duelo)
    expect(leerCola()).toEqual([])
    expect((await historial()).map((s) => s.id)).toEqual([id])
    await repo().eliminarEscaneo(id)
    expect(await historial()).toEqual([])
  })

  it('publicar en el Radar sí pide cuenta', async () => {
    mundo.salir()
    await expect(repo().reportarAlerta(alerta)).rejects.toMatchObject({ code: '42501' })
  })

  it('el invitado guarda en el teléfono y, si luego entra Ana, no pasa a su cuenta', async () => {
    mundo.salir()
    await guardarSinRed()
    expect(await historial()).toHaveLength(1)
    mundo.entrar('ana_demo')
    mundo.red = 'bien'
    await subir()
    expect(autores()).toEqual([])
    mundo.salir()
    expect(await historial()).toHaveLength(1)
  })
})

describe('la cuenta no se puede comprobar sin red', () => {
  it('sigue valiendo la última comprobada, también al reabrir', async () => {
    registrarDueno(undefined)
    expect(duenoActual()).toBe('ana_demo')
    vi.resetModules()
    expect((await import('./duenoSesion')).duenoActual()).toBe('ana_demo')
  })

  it('al salir se olvida', () => {
    mundo.salir()
    expect(mundo.guardado.has(CLAVE_DUENO)).toBe(false)
  })
})

describe('borrados', () => {
  it('sin red no se borra: sigue pendiente y visible', async () => {
    await guardarSinRed()
    const [fila] = await historial()
    await expect(repo().eliminarEscaneo(fila?.id ?? '')).rejects.toBeTruthy()
    expect(leerCola()).toHaveLength(1)
    expect(await historial()).toHaveLength(1)
  })

  it('lo borrado con red tampoco reaparece luego sin red', async () => {
    await guardarSinRed()
    mundo.red = 'bien'
    await subir()
    const [fila] = await historial()
    await repo().eliminarEscaneo(fila?.id ?? '')
    mundo.red = 'sin red'
    expect(await historial()).toEqual([])
  })
})
