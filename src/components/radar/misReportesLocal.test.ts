import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_MIS_REPORTES, conEstadoActual, guardarMiReporte, leerMisReportes, MAXIMO_MIS_REPORTES } from './misReportesLocal'
import type { PriceAlert } from '../../types/repositorio'

const base = { product_name: 'Galletas Ficticias 200 g', created_at: '2026-12-19T22:00:00.000Z', status: 'pendiente' as const }

describe('misReportesLocal', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('guarda el reporte y lo recupera en otra visita', () => {
    guardarMiReporte({ id: 'a1', ...base })
    expect(leerMisReportes()).toEqual([{ id: 'a1', ...base }])
  })

  it('no duplica, pone el último primero y limita a 20', () => {
    for (let i = 0; i < MAXIMO_MIS_REPORTES + 3; i++) guardarMiReporte({ id: `r${i}`, ...base })
    guardarMiReporte({ id: 'r5', ...base })
    const lista = leerMisReportes()
    expect(lista).toHaveLength(MAXIMO_MIS_REPORTES)
    expect(lista[0]?.id).toBe('r5')
    expect(lista.filter((r) => r.id === 'r5')).toHaveLength(1)
  })

  it('ignora datos dañados sin romper', () => {
    localStorage.setItem(CLAVE_MIS_REPORTES, '{no es json')
    expect(leerMisReportes()).toEqual([])
    localStorage.setItem(CLAVE_MIS_REPORTES, JSON.stringify([{ id: 1 }, { id: 'ok', ...base }]))
    expect(leerMisReportes().map((r) => r.id)).toEqual(['ok'])
  })

  it('marca Publicado cuando el reporte aparece verificado en el muro', () => {
    const propios = [{ id: 'a1', ...base }, { id: 'a2', ...base }]
    const muro = [{ id: 'a2', status: 'verificado' } as PriceAlert]
    expect(conEstadoActual(propios, muro).map((r) => r.status)).toEqual(['pendiente', 'verificado'])
    expect(conEstadoActual(propios, null).map((r) => r.status)).toEqual(['pendiente', 'pendiente'])
  })
})
