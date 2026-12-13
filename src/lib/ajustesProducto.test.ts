import { describe, expect, it } from 'vitest'
import { ajustesDesde, conTipoPromo, evaluarConAjustes, hayAjustes } from './ajustesProducto'
import { IVA_INCLUIDO } from './promosIva'

describe('ajustesProducto', () => {
  it('parte de la unidad leída con IVA 15 % incluido y sin promo', () => {
    const a = ajustesDesde('ml')
    expect(a).toEqual({ unidad: 'ml', iva: IVA_INCLUIDO, promo: { tipo: 'ninguna' } })
    expect(hayAjustes(a, 'ml')).toBe(false)
    expect(hayAjustes({ ...a, unidad: 'l' }, 'ml')).toBe(true)
  })

  it('conserva N y $X al volver a elegir «Lleva N por $X»', () => {
    const lleva = { tipo: 'lleva_n_por_x' as const, n: 3, precioTotal: 5 }
    expect(conTipoPromo(lleva, 'lleva_n_por_x')).toBe(lleva)
    expect(conTipoPromo(lleva, '2x1')).toEqual({ tipo: '2x1' })
  })

  it('evalúa con unidades locales y promos (datos ficticios)', () => {
    const ev = evaluarConAjustes(
      { A: { product_name: 'Arroz ficticio', price: 2, quantity: 1, }, B: { product_name: 'Arroz demo', price: 1.2, quantity: 500 } },
      { A: { ...ajustesDesde('g'), unidad: 'kg' }, B: { ...ajustesDesde('g'), promo: { tipo: '2x1' } } },
    )
    expect(ev.ok).toBe(true)
    if (ev.ok) {
      expect(ev.ganador).toBe('B')
      expect(ev.b.compra).toEqual({ product_name: 'Arroz demo', price: 1.2, quantity: 1000, unit: 'g' })
    }
  })
})
