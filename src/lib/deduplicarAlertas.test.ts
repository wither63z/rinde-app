import { describe, expect, it } from 'vitest'
import type { PriceAlert } from '../types/repositorio'
import { buscarDuplicadoReciente, deduplicarAlertas, palabrasClave, similitud } from './deduplicarAlertas'

const base: PriceAlert = {
  id: 'a1', product_name: 'Arroz Ficticio 1 kg', store_name: 'Mercado Demo', alert_type: 'oferta_real',
  category: 'despensa', description: 'Precio de prueba', status: 'pendiente',
  created_at: '2026-12-18T10:00:00Z', verified_at: null,
} as unknown as PriceAlert
const alerta = (o: Partial<PriceAlert>): PriceAlert => ({ ...base, ...o })

describe('deduplicarAlertas', () => {
  it('ignora conectores y normaliza 1000 g = 1 kg', () => {
    expect(palabrasClave('Arroz de la casa 1000 g')).toEqual(new Set(['arroz', 'casa', '1000g']))
    expect(similitud('Arroz Ficticio 1 kg', 'arroz ficticio 1000g')).toBe(1)
    expect(similitud('Leche 1 l', 'leche 1000 ml')).toBe(1)
  })

  it('agrupa dentro de 72 h y prefiere la verificada más reciente', () => {
    const r = deduplicarAlertas([
      alerta({ id: 'a1' }),
      alerta({ id: 'a2', product_name: 'arroz ficticio 1000 g', status: 'verificado', created_at: '2026-12-19T10:00:00Z' }),
      alerta({ id: 'a3', created_at: '2026-12-10T10:00:00Z' }),
      alerta({ id: 'a4', store_name: 'Otro Local' }),
    ])
    expect(r.map((g) => [g.alerta.id, g.confirmaciones])).toEqual([['a2', 2], ['a3', 1], ['a4', 1]])
  })

  it('sin verificadas elige la pendiente más antigua', () => {
    const r = deduplicarAlertas([alerta({ id: 'b2', created_at: '2026-12-18T12:00:00Z' }), alerta({ id: 'b1' })])
    expect(r).toEqual([{ alerta: expect.objectContaining({ id: 'b1' }), confirmaciones: 2 }])
  })

  it('no mezcla tipos distintos', () => {
    expect(deduplicarAlertas([alerta({}), alerta({ id: 'x', alert_type: 'reduflacion' })])).toHaveLength(2)
  })

  it('buscarDuplicadoReciente respeta la ventana', () => {
    const ahora = Date.parse('2026-12-19T12:00:00Z')
    const nuevo = { product_name: 'Arroz ficticio 1kg', store_name: 'mercado demo', alert_type: 'oferta_real' as const }
    expect(buscarDuplicadoReciente(nuevo, [base], ahora)?.id).toBe('a1')
    expect(buscarDuplicadoReciente(nuevo, [base], ahora + 4 * 86_400_000)).toBeNull()
  })
})
