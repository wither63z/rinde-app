import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_COLA, encolar, esperaReintento, estadoCola, leerCola, sincronizarCola } from './colaSincronizacion'
import { registrarDueno } from './duenoSesion'
import { conRespaldo } from './repositorio'
import { crearRepositorioMock } from './repositorioMock'
import type { NewScan, RepositorioRinde } from '../types/repositorio'

const producto = { product_name: 'Detergente Demo', price: 3.5, quantity: 500, unit: 'g' as const }
const duelo: NewScan = { product_a: producto, product_b: { ...producto, price: 4 }, unit: 'g', winner: 'A', savings_percent: 12.5, source: 'manual' }
const alerta = { product_name: 'Café Demo', category: 'despensa' as const, alert_type: 'oferta_falsa' as const, description: 'El cartel dice oferta pero sube el precio' }

function remoto(falla?: unknown): RepositorioRinde & { subidos: unknown[] } {
  const subidos: unknown[] = []
  const base = crearRepositorioMock({ persistir: false })
  return {
    ...base, nombre: 'supabase', subidos,
    guardarEscaneo: async (s) => { if (falla) throw falla; subidos.push(s); return base.guardarEscaneo(s) },
    reportarAlerta: async (a) => { if (falla) throw falla; subidos.push(a); return base.reportarAlerta(a) },
  }
}

describe('colaSincronizacion', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) })
  })
  beforeEach(() => registrarDueno('ana_demo'))
  afterEach(() => { registrarDueno(null); vi.unstubAllGlobals() })

  it('encola duelos y reportes válidos y rechaza datos fuera de esquema', () => {
    expect(encolar('escaneo', duelo)).toBe(true)
    expect(encolar('alerta', alerta)).toBe(true)
    expect(encolar('alerta', { product_name: '' })).toBe(false)
    expect(leerCola().map((i) => i.tipo)).toEqual(['escaneo', 'alerta'])
  })

  it('descarta una cola corrupta en localStorage', () => {
    localStorage.setItem(CLAVE_COLA, '[{"tipo":"otro"}]')
    expect(leerCola()).toEqual([])
  })

  it('sube en orden, vacía la cola y marca la hora', async () => {
    encolar('escaneo', duelo)
    encolar('alerta', alerta)
    const repo = remoto()
    expect(await sincronizarCola(repo)).toBe(2)
    expect(repo.subidos).toHaveLength(2)
    expect(estadoCola().pendientes).toBe(0)
    expect(estadoCola().sincronizadoEn).not.toBeNull()
  })

  it('sin red se detiene y conserva todo lo pendiente', async () => {
    encolar('escaneo', duelo)
    encolar('alerta', alerta)
    expect(await sincronizarCola(remoto(new TypeError('Failed to fetch')))).toBe(0)
    expect(leerCola()).toHaveLength(2)
  })

  it('con el repositorio real: sin red encola, y al sincronizar sigue pendiente', async () => {
    const red = new TypeError('Failed to fetch')
    const alFallar = (_e: unknown, metodo: keyof RepositorioRinde, args: unknown[]) => {
      if (metodo === 'guardarEscaneo') encolar('escaneo', args[0])
    }
    await conRespaldo(remoto(red), crearRepositorioMock({ persistir: false }), alFallar).guardarEscaneo(duelo)
    expect(leerCola()).toHaveLength(1)
    expect(await sincronizarCola(remoto(red))).toBe(0)
    expect(leerCola()).toHaveLength(1)
  })
})

describe('esperaReintento', () => {
  it('crece de 20 s a 5 min y se queda en el tope', () => {
    expect([0, 1, 2, 3, 4, 5, 50].map(esperaReintento)).toEqual([20_000, 40_000, 80_000, 160_000, 300_000, 300_000, 300_000])
  })
  it('un número raro empieza por la primera espera', () => {
    expect(esperaReintento(-3)).toBe(20_000)
    expect(esperaReintento(Number.NaN)).toBe(20_000)
  })
})
