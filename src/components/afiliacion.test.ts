import { expect, it } from 'vitest'
import { ajustesDesde } from '../lib/ajustesProducto'
import { evaluarAfiliacion } from './afiliacion'

const productos = {
  A: { product_name: 'Arroz ficticio A', price: 5, quantity: 500 },
  B: { product_name: 'Arroz ficticio B', price: 4.5, quantity: 500 },
}

it('aplica la rebaja una vez al total del paquete con precio fijo y conserva el cartel', () => {
  const resultado = evaluarAfiliacion(productos, {
    A: { ...ajustesDesde('g'), descuento: 20, promo: { tipo: 'lleva_n_por_x', n: 2, precioTotal: 8 } },
    B: ajustesDesde('g'),
  })
  if (!resultado.ok) throw new Error(resultado.mensaje)
  expect(resultado.a.total).toBeCloseTo(6.4)
  expect(resultado.a.cantidadBase).toBe(1000)
  expect(productos.A.price).toBe(5)
})

it('combina afiliación e IVA sin volver a cobrar el impuesto', () => {
  const resultado = evaluarAfiliacion(productos, {
    A: { ...ajustesDesde('g', { tasa: 15, incluido: false }), descuento: 10 },
    B: ajustesDesde('g'),
  })
  if (!resultado.ok) throw new Error(resultado.mensaje)
  expect(resultado.a.total).toBeCloseTo(4.5 * 1.15)
  expect(resultado.b.total).toBe(4.5)
  expect(resultado.ganador).toBe('B')
})
