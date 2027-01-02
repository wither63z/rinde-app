import { describe, expect, it } from 'vitest'
import type { PriceAlert, Scan } from '../types/repositorio'
import { detectarReduflacion } from './reduflacion'

// Datos 100 % ficticios.
const scan = (nombre: string, cantidad: number, unit: Scan['unit'] = 'g'): Scan => ({
  id: 's1', created_at: '2026-12-01T10:00:00Z', unit, winner: 'A', savings_percent: 5, source: 'manual',
  product_a: { product_name: nombre, price: 2, quantity: cantidad, unit, package_quantity: cantidad },
  product_b: { product_name: 'Otro Demo', price: 3, quantity: 900, unit },
})

const alerta = (over: Partial<PriceAlert>): PriceAlert => ({
  id: 'a1', status: 'verificado', created_at: '2026-12-01T10:00:00Z', verified_at: null,
  product_name: 'Café Demo', category: 'despensa', alert_type: 'reduflacion',
  description: 'El contenido bajó sin cambiar el precio.', ...over,
})

describe('detectarReduflacion', () => {
  it('detecta menos contenido que en un duelo guardado (sin tildes ni mayúsculas)', () => {
    const r = detectarReduflacion({ product_name: 'CAFÉ demo', price: 4, quantity: 450, unit: 'g' }, [scan('Cafe Demo', 500)], [])
    expect(r).toMatchObject({ cantidadAnterior: 500, cantidadActual: 450, fuente: 'historial' })
    expect(r?.porcentajePerdido).toBeCloseTo(10)
  })

  it('usa la cantidad anterior de una alerta y elige la mayor pérdida', () => {
    const r = detectarReduflacion(
      { product_name: 'Café Demo', price: 4, quantity: 400, unit: 'g' },
      [scan('Café Demo', 450)],
      [alerta({ previous_quantity: 500, current_quantity: 450, unit: 'g' })],
    )
    expect(r).toMatchObject({ cantidadAnterior: 500, fuente: 'alerta' })
    expect(r?.porcentajePerdido).toBeCloseTo(20)
  })

  it('ignora otra unidad, otro producto, la misma cantidad o una cantidad mayor', () => {
    const p = { product_name: 'Café Demo', price: 4, quantity: 500, unit: 'g' } as const
    expect(detectarReduflacion(p, [scan('Café Demo', 600, 'ml')], [])).toBeNull()
    expect(detectarReduflacion(p, [scan('Té Demo', 600)], [])).toBeNull()
    expect(detectarReduflacion(p, [scan('Café Demo', 500), scan('Café Demo', 400)], [])).toBeNull()
  })

  it('ignora alertas sin cantidad anterior o sin unidad, y datos inválidos', () => {
    const p = { product_name: 'Café Demo', price: 4, quantity: 450, unit: 'g' } as const
    expect(detectarReduflacion(p, [], [alerta({ alert_type: 'oferta_falsa' })])).toBeNull()
    expect(detectarReduflacion({ ...p, quantity: 0 }, [scan('Café Demo', 500)], [])).toBeNull()
    expect(detectarReduflacion({ ...p, product_name: '  ' }, [scan('  ', 500)], [])).toBeNull()
  })
})
