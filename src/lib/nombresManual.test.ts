import { describe, expect, it } from 'vitest'
import { rellenarNombres } from './nombresManual'
import { manualCompareSchema } from '../schemas/rinde.schemas'

describe('rellenarNombres', () => {
  it('sin nombre, la comparación es válida con Producto A y B', () => {
    const v = rellenarNombres({ productA: { price: 2.5, quantity: 500, unit: 'g' }, productB: { product_name: '  ', price: 4.4, quantity: 1000, unit: 'g' } })
    const r = manualCompareSchema.safeParse(v)
    expect(r.success && [r.data.productA.product_name, r.data.productB.product_name]).toEqual(['Producto A', 'Producto B'])
  })
  it('conserva los nombres escritos y no inventa precios', () => {
    const v = rellenarNombres({ productA: { product_name: 'Arroz demo' }, productB: {} }) as Record<string, Record<string, unknown>>
    expect(v.productA).toEqual({ product_name: 'Arroz demo' })
    expect(v.productB).toEqual({ product_name: 'Producto B' })
    expect(rellenarNombres(null)).toBeNull()
  })
})
