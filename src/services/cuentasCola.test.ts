import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearRedFicticia } from '../../tests/apoyo/redFicticia'
import type { NewScan } from '../types/repositorio'
import { estadoCola, leerCola, sincronizarCola } from './colaSincronizacion'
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

describe('cambio de cuenta', () => {
  it('lo pendiente de Ana no se sube con Beto, y se sube cuando Ana vuelve', async () => {
    await guardarSinRed()
    await repo().reportarAlerta(alerta)
    mundo.entrar('beto_demo')
    mundo.red = 'bien'
    expect(estadoCola().pendientes).toBe(0)
    expect(await subir()).toBe(0)
    expect(autores()).toEqual([])
    expect(leerCola()).toHaveLength(2)
    mundo.entrar('ana_demo')
    expect(estadoCola().pendientes).toBe(2)
    expect(await subir()).toBe(2)
    expect(autores()).toEqual(['ana_demo'])
    expect(mundo.base.filas('price_alerts').map((f) => f.reporter_id)).toEqual(['ana_demo'])
    expect(leerCola()).toEqual([])
  })

  it('cada cuenta sube solo lo suyo, aunque compartan teléfono y datos', async () => {
    await guardarSinRed()
    mundo.entrar('beto_demo')
    await guardarSinRed()
    mundo.red = 'bien'
    expect(await subir()).toBe(1)
    expect(autores()).toEqual(['beto_demo'])
    mundo.entrar('ana_demo')
    await subir()
    expect(autores().sort()).toEqual(['ana_demo', 'beto_demo'])
  })

  it('sin red, Beto no ve en el teléfono lo que guardó Ana', async () => {
    await guardarSinRed()
    mundo.entrar('beto_demo')
    expect(await historial()).toEqual([])
    mundo.entrar('ana_demo')
    expect(await historial()).toHaveLength(1)
  })

  it('si la sesión cambia mientras se guarda, queda pendiente para quien guardó', async () => {
    mundo.red = 'se pierde la respuesta'
    mundo.antes = () => mundo.entrar('beto_demo')
    await repo().guardarEscaneo(duelo).catch(() => undefined)
    expect(autores()).not.toContain('beto_demo')
    expect(leerCola().map((i) => i.dueno)).toEqual(['ana_demo'])
  })
})

describe('la sesión cambia a mitad de la subida', () => {
  it.each([['sale', null], ['entra Beto', 'beto_demo']] as const)('%s: nada va a otra cuenta ni se pierde', async (_caso, nueva) => {
    await guardarSinRed(3)
    mundo.red = 'bien'
    mundo.antes = () => mundo.entrar(nueva)
    expect(await subir()).toBe(0)
    expect(autores()).toEqual([])
    expect(leerCola()).toHaveLength(3)
    mundo.entrar('ana_demo')
    expect(await subir()).toBe(3)
    expect(autores()).toEqual(['ana_demo', 'ana_demo', 'ana_demo'])
  })

  it('si Beto pide subir lo suyo mientras termina lo de Ana, no hay que esperar otro aviso', async () => {
    mundo.entrar('beto_demo')
    await guardarSinRed()
    mundo.entrar('ana_demo')
    await guardarSinRed()
    mundo.red = 'bien'
    mundo.antes = () => { mundo.entrar('beto_demo'); void subir() }
    await subir()
    expect(autores()).toEqual(['beto_demo'])
    expect(leerCola().map((i) => i.dueno)).toEqual(['ana_demo'])
  })

  it('respuesta perdida de Ana, turno de Beto y regreso de Ana: una sola comparación', async () => {
    mundo.red = 'se pierde la respuesta'
    await repo().guardarEscaneo(duelo)
    mundo.red = 'bien'
    mundo.entrar('beto_demo')
    await subir()
    mundo.entrar('ana_demo')
    expect(await subir()).toBe(1)
    expect(autores()).toEqual(['ana_demo'])
  })
})
