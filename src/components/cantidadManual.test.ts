import { describe, expect, test } from 'vitest'
import { ajustesDesde } from '../lib/ajustesProducto'
import { normalizarManual } from './cantidadManual'
import { opcionesCantidad } from '../lib/cantidadEtiqueta'

describe('confirmación de cantidad escrita', () => {
  test.each(['1.000', '1,000'])('ambigua %s incluso con decimal entero', texto => {
    expect(opcionesCantidad(texto, 'g')).toEqual({ decimal: 1, entero: 1000 })
    expect(opcionesCantidad(texto, 'ml')).toEqual({ decimal: 1, entero: 1000 })
    const datos = normalizarManual({ productA: { quantity: texto }, productB: { quantity: 500 } }, { A: ajustesDesde('g'), B: ajustesDesde('g') })
    expect(datos.productA.quantity).toBeNaN()
    expect(datos.productB.quantity).toBe(500)
  })
  test('las elecciones numéricas y los decimales legítimos no se reinterpretan', () => {
    const par = { A: ajustesDesde('g'), B: ajustesDesde('g') }
    expect(opcionesCantidad('1.250', 'g')).toEqual({ decimal: 1.25, entero: 1250 })
    for (const [entrada, esperado] of [[1.125, 1.125], ['0,125', 0.125], ['1000', 1000], ['1', 1]] as const) {
      expect(opcionesCantidad(entrada, 'g')).toBeNull()
      expect(normalizarManual({ productA: { quantity: entrada } }, par).productA.quantity).toBe(esperado)
    }
    const medidas = { A: { ...ajustesDesde('g'), unidad: 'kg' as const }, B: { ...ajustesDesde('ml'), unidad: 'l' as const } }
    const datos = normalizarManual({ productA: { quantity: '0,125' }, productB: { quantity: '1.250' } }, medidas)
    expect(datos.productA.quantity).toBe(0.125)
    expect(datos.productB.quantity).toBe(1.25)
  })
})
