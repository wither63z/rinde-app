import { describe, expect, it } from 'vitest'
import { precioConIva, precioEfectivo, type ConfigIva } from './promosIva'

const incluido: ConfigIva = { tasa: 15, incluido: true }
const sinIncluir: ConfigIva = { tasa: 15, incluido: false }
const exento: ConfigIva = { tasa: 0, incluido: false }

describe('precioConIva', () => {
  it('suma el 15 % solo si no está incluido', () => {
    expect(precioConIva(10, sinIncluir)).toBeCloseTo(11.5)
    expect(precioConIva(10, incluido)).toBe(10)
  })

  it('IVA 0 % nunca suma, esté o no marcado como incluido', () => {
    expect(precioConIva(10, exento)).toBe(10)
    expect(precioConIva(10, { tasa: 0, incluido: true })).toBe(10)
  })
})

describe('precioEfectivo', () => {
  it.each([
    ['ninguna', 1, 2, 2],
    ['2x1', 2, 2, 1],
    ['3x2', 3, 4, 4 / 3],
    ['segunda_50', 2, 3, 1.5],
  ] as const)('%s con $2 de cartel: %d paquetes, total %d', (tipo, paquetes, total, porPaquete) => {
    const r = precioEfectivo(2, { tipo }, incluido)
    expect(r).toMatchObject({ ok: true, paquetes })
    if (r.ok) {
      expect(r.total).toBeCloseTo(total)
      expect(r.porPaquete).toBeCloseTo(porPaquete)
    }
  })

  it('aplica el IVA una sola vez después de la promoción', () => {
    const r = precioEfectivo(2, { tipo: '2x1' }, sinIncluir)
    expect(r.ok && r.total).toBeCloseTo(2.3)
  })

  it('«lleva N por $X» usa el precio total del cartel, no el unitario', () => {
    const r = precioEfectivo(99, { tipo: 'lleva_n_por_x', n: 3, precioTotal: 5 }, sinIncluir)
    expect(r).toMatchObject({ ok: true, paquetes: 3 })
    if (r.ok) expect(r.porPaquete).toBeCloseTo(5.75 / 3)
  })

  it('rechaza promociones o precios no válidos', () => {
    expect(precioEfectivo(2, { tipo: 'lleva_n_por_x', n: 0, precioTotal: 5 }, incluido).ok).toBe(false)
    expect(precioEfectivo(2, { tipo: 'lleva_n_por_x', n: 2.5, precioTotal: 5 }, incluido).ok).toBe(false)
    expect(precioEfectivo(2, { tipo: 'lleva_n_por_x', n: 2, precioTotal: 0 }, incluido).ok).toBe(false)
    expect(precioEfectivo(0, { tipo: '2x1' }, incluido).ok).toBe(false)
  })

  it.each([
    ['sin promo', { tipo: 'ninguna' }, 1.8],
    ['3x2', { tipo: '3x2' }, 3.6],
    ['lleva N por $X', { tipo: 'lleva_n_por_x', n: 3, precioTotal: 5 }, 4.5],
  ] as const)('10 %% de afiliado con %s', (_n, promo, total) => {
    const r = precioEfectivo(2, promo, incluido, 10)
    expect(r.ok && r.total).toBeCloseTo(total)
  })

  it('el descuento va antes del IVA y el IVA se suma una sola vez', () => {
    const r = precioEfectivo(10, { tipo: 'ninguna' }, sinIncluir, 20)
    expect(r.ok && r.total).toBeCloseTo(9.2) // 10 − 20 % = 8; 8 + 15 % = 9,20
  })

  it('sin descuento, o con 0 %, el resultado es idéntico al de siempre', () => {
    expect(precioEfectivo(2.99, { tipo: '2x1' }, sinIncluir, 0)).toEqual(precioEfectivo(2.99, { tipo: '2x1' }, sinIncluir))
  })

  it('acepta de 0 a 90 y rechaza el resto', () => {
    expect(precioEfectivo(2, { tipo: 'ninguna' }, incluido, 90).ok).toBe(true)
    for (const malo of [-1, 90.01, 100, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(precioEfectivo(2, { tipo: 'ninguna' }, incluido, malo)).toEqual({ ok: false, mensaje: 'El descuento debe estar entre 0 y 90 %' })
    }
  })
})
