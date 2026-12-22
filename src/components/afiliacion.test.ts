import { expect, it, vi } from 'vitest'
import { ajustesDesde } from '../lib/ajustesProducto'
import { CLAVE_BORRADOR } from '../services/borradorManual'
import { evaluarAfiliacion, guardarManual, recuperar } from './afiliacion'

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

it('recupera promociones e IVA independientes y conserva borradores antiguos', () => {
  const datos = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => datos.set(k, v),
  })
  const base = ajustesDesde('g')
  try {
    datos.set(CLAVE_BORRADOR, JSON.stringify({ A: { unidad: 'lb', descuento: 10 } }))
    expect(recuperar('A', base)).toEqual({ ...base, unidad: 'lb', descuento: 10 })
    expect(recuperar('B', base)).toEqual(base)
    guardarManual({ productA: productos.A, productB: productos.B }, {
      A: { ...base, promo: { tipo: '3x2' }, iva: { tasa: 15, incluido: false } },
      B: { ...base, promo: { tipo: 'lleva_n_por_x', n: 3, precioTotal: 8.25 } },
    })
    expect(recuperar('A', base)).toMatchObject({ promo: { tipo: '3x2' }, iva: { tasa: 15, incluido: false } })
    expect(recuperar('B', base)).toMatchObject({ promo: { tipo: 'lleva_n_por_x', n: 3, precioTotal: 8.25 }, iva: base.iva })

    guardarManual({ productA: productos.A, productB: productos.B }, {
      A: { ...base, promo: { tipo: 'lleva_n_por_x', n: 2, precioTotal: Number.NaN } }, B: base,
    })
    const incompleto = recuperar('A', base)
    expect(incompleto.promo).toEqual({ tipo: 'lleva_n_por_x', n: 2, precioTotal: Number.NaN })
    expect(evaluarAfiliacion(productos, { A: incompleto, B: base }).ok).toBe(false)
    datos.set(CLAVE_BORRADOR, JSON.stringify({ A: { unidad: 'ajena', promo: { tipo: 'inventada' }, iva: { tasa: 999, incluido: 'no' } } }))
    expect(recuperar('A', base)).toMatchObject(base)
  } finally { vi.unstubAllGlobals() }
})
