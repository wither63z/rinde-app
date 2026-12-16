import { describe, expect, it } from 'vitest'
import { resumenRadar } from './radar'
import type { PriceAlert, Scan } from '../types/repositorio'

const AHORA = Date.parse('2026-12-06T12:00:00Z')
const diasAtras = (d: number) => new Date(AHORA - d * 86_400_000).toISOString()

const alerta = (id: string, over: Partial<PriceAlert>): PriceAlert => ({
  id,
  product_name: `Producto ${id}`,
  category: 'despensa',
  alert_type: 'reduflacion',
  description: 'Menos gramos al mismo precio',
  status: 'verificado',
  created_at: diasAtras(1),
  verified_at: diasAtras(1),
  ...over,
})

const scan = (savings: number, category?: Scan['category']): Scan => ({
  id: crypto.randomUUID(),
  created_at: diasAtras(0),
  product_a: { product_name: 'A', price: 1, quantity: 1, unit: 'g' },
  product_b: { product_name: 'B', price: 1, quantity: 1, unit: 'g' },
  unit: 'g',
  winner: savings === 0 ? 'empate' : 'A',
  savings_percent: savings,
  source: 'manual',
  category,
})

describe('resumenRadar', () => {
  it('un reporte viejo verificado hoy no entra al top de la semana', () => {
    const r = resumenRadar([alerta('rejuvenecida', { created_at: diasAtras(30), verified_at: diasAtras(0.1) })], [], { ahora: AHORA })
    expect(r.topSemana).toEqual([])
  })

  it('top de la semana: solo verificadas, dentro de 7 días, más recientes primero', () => {
    const r = resumenRadar(
      [
        alerta('vieja', { verified_at: diasAtras(9), created_at: diasAtras(10) }),
        alerta('pendiente', { status: 'pendiente', verified_at: null }),
        alerta('ayer', { alert_type: 'oferta_falsa' }),
        alerta('hoy', { created_at: diasAtras(0.1), verified_at: diasAtras(0.05) }),
      ],
      [],
      { ahora: AHORA },
    )
    expect(r.topSemana.map((a) => a.id)).toEqual(['hoy', 'ayer'])
    expect(r.conteoSemana).toEqual({ oferta_real: 0, oferta_falsa: 1, reduflacion: 1, cobro_irregular: 0 })
  })

  it('respeta el límite', () => {
    const muchas = Array.from({ length: 8 }, (_, i) => alerta(String(i), {}))
    expect(resumenRadar(muchas, [], { ahora: AHORA, limite: 3 }).topSemana).toHaveLength(3)
  })

  it('ranking por categoría ordenado por ahorro promedio; sin categoría cuenta como otro', () => {
    const r = resumenRadar([], [scan(20, 'limpieza'), scan(10, 'limpieza'), scan(30, 'despensa'), scan(0), scan(5)], {
      ahora: AHORA,
    })
    expect(r.ranking).toEqual([
      { category: 'despensa', comparaciones: 1, ahorroPromedio: 30, ahorroMaximo: 30 },
      { category: 'limpieza', comparaciones: 2, ahorroPromedio: 15, ahorroMaximo: 20 },
      { category: 'otro', comparaciones: 2, ahorroPromedio: 2.5, ahorroMaximo: 5 },
    ])
  })

  it('sin datos devuelve listas vacías', () => {
    expect(resumenRadar([], [], { ahora: AHORA })).toEqual({
      topSemana: [],
      conteoSemana: { oferta_real: 0, oferta_falsa: 0, reduflacion: 0, cobro_irregular: 0 },
      ranking: [],
    })
  })
})
