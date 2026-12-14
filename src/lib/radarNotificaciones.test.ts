import { describe, expect, it } from 'vitest'
import type { PriceAlert } from '../types/repositorio'
import { contarNuevas, filtrarMuro, textoInsignia, type ItemMuro } from './radarNotificaciones'

const alerta = (id: string, alert_type: PriceAlert['alert_type']): ItemMuro => ({
  tipo: 'alerta',
  alerta: { id, alert_type, product_name: `Demo ${id}`, category: 'otro', description: 'Descripción ficticia de prueba', status: 'verificado', created_at: '2026-01-10T00:00:00Z', verified_at: '2026-01-10T00:00:00Z' },
})
const nota: ItemMuro = { tipo: 'boletin', nota: { id: 'n1', titulo: 'Compara por gramo', resumen: 'El envase grande no siempre rinde más.', tema: 'ahorro' } }
const muro = [alerta('a', 'oferta_real'), alerta('b', 'oferta_falsa'), alerta('c', 'reduflacion'), alerta('d', 'cobro_irregular'), nota]

describe('contarNuevas', () => {
  const fechas = ['2026-01-01T10:00:00Z', '2026-01-02T10:00:00Z', 'fecha-rota']
  it('cuenta solo lo posterior a la última visita', () => {
    expect(contarNuevas(fechas, '2026-01-01T12:00:00Z')).toBe(1)
  })
  it('sin visita previa cuenta todas las fechas válidas', () => {
    expect(contarNuevas(fechas, null)).toBe(2)
  })
  it('una visita inválida no inventa avisos', () => {
    expect(contarNuevas(fechas, 'nunca')).toBe(0)
  })
  it('la misma fecha que la visita ya está leída', () => {
    expect(contarNuevas(['2026-01-02T10:00:00Z'], '2026-01-02T10:00:00Z')).toBe(0)
  })
})

describe('textoInsignia', () => {
  it.each([[0, null], [-3, null], [1, '1'], [9, '9'], [10, '+9'], [57, '+9'], [Number.NaN, null]])('%s → %s', (n, esperado) => {
    expect(textoInsignia(n)).toBe(esperado)
  })
})

describe('filtrarMuro', () => {
  const ids = (f: Parameters<typeof filtrarMuro>[1]) => filtrarMuro(muro, f).map((i) => (i.tipo === 'alerta' ? i.alerta.id : i.nota.id))
  it('todas devuelve todo', () => expect(ids('todas')).toEqual(['a', 'b', 'c', 'd', 'n1']))
  it('ofertas = ofertas reales', () => expect(ids('ofertas')).toEqual(['a']))
  it('engaños = oferta engañosa y cobro irregular', () => expect(ids('engaños')).toEqual(['b', 'd']))
  it('trae_menos = reduflación', () => expect(ids('trae_menos')).toEqual(['c']))
  it('boletin_ia = solo notas', () => expect(ids('boletin_ia')).toEqual(['n1']))
})
