import { describe, expect, it } from 'vitest'
import { verificarOferta } from './ofertaAritmetica'

// Datos 100 % ficticios.
const normal = { product_name: 'Detergente Demo 1 kg', price: 4.5, quantity: 1000, unit: 'g' } as const
const ahorro = { product_name: 'Detergente Demo 2 kg', price: 9.9, quantity: 2000, unit: 'g' } as const

describe('verificarOferta', () => {
  it('el envase más grande que cuesta más por unidad es engañoso', () => {
    const r = verificarOferta(normal, ahorro)
    expect(r).toMatchObject({ slot: 'B', motivo: 'mayor_tamano' })
    expect(r?.sobrecostoPercent).toBeCloseTo(10)
  })

  it('el envase más grande que sí abarata no es engañoso', () => {
    expect(verificarOferta(normal, { ...ahorro, price: 8 })).toBeNull()
  })

  it('igual costo por unidad cuenta como engañoso (no mejora)', () => {
    expect(verificarOferta(normal, { ...ahorro, price: 9 })).toMatchObject({ slot: 'B', sobrecostoPercent: 0 })
  })

  it('prioriza el producto marcado por la lectura, aunque sea el más pequeño', () => {
    const r = verificarOferta({ ...normal, price: 6 }, ahorro, { A: true, B: false })
    expect(r).toMatchObject({ slot: 'A', motivo: 'marcado' })
    expect(verificarOferta(normal, ahorro, { A: true, B: false })).toBeNull()
  })

  it('no decide con unidades distintas, datos inválidos o tamaños iguales sin marca', () => {
    expect(verificarOferta(normal, { ...ahorro, unit: 'ml' })).toBeNull()
    expect(verificarOferta(normal, { ...ahorro, price: 0 })).toBeNull()
    expect(verificarOferta(normal, { ...normal, price: 5 })).toBeNull()
    expect(verificarOferta(normal, { ...normal, price: 5 }, { A: true, B: true })).toBeNull()
  })
})
