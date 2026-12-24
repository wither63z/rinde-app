import { describe, expect, it } from 'vitest'
import { ZONA_ECUADOR, diaEn, fechaNoticia } from './fechaNoticia'

/** 23 dic 2026, 22:57 en Guayaquil: en UTC ya es 24. */
const NOCHE = new Date('2026-12-24T03:57:00Z')
const ver = (nota: { fecha?: string; publicada?: string }, ahora = NOCHE, zona = ZONA_ECUADOR) => fechaNoticia(nota, ahora, zona)

describe('fecha de las noticias', () => {
  it.each([['18:59', '2026-12-23T23:59:00Z'], ['19:00', '2026-12-24T00:00:00Z'], ['22:30', '2026-12-24T03:30:00Z'], ['23:59', '2026-12-24T04:59:59Z']])(
    'publicada a las %s de Ecuador es del 23', (_hora, publicada) => {
      expect(diaEn(new Date(publicada))).toBe('2026-12-23')
      expect(ver({ fecha: '2026-12-24', publicada }, new Date('2026-12-24T15:00:00Z'))).toBe('23 dic 2026')
    })

  it('a medianoche de Ecuador ya es 24', () => {
    expect(ver({ publicada: '2026-12-24T05:00:00Z' }, new Date('2026-12-24T05:00:00Z'))).toBe('24 dic 2026')
  })

  it('usa la zona de quien lee', () => {
    const publicada = '2026-12-24T03:30:00Z'
    expect(ver({ publicada }, NOCHE, 'Europe/Madrid')).toBe('24 dic 2026')
    expect(ver({ publicada: '2026-12-24T05:30:00Z' }, new Date('2026-12-24T05:40:00Z'), 'Pacific/Galapagos')).toBe('23 dic 2026')
  })

  it('con el Worker anterior, que solo manda el día en UTC, tampoco sale una fecha futura', () => {
    expect(ver({ fecha: '2026-12-24' })).toBe('23 dic 2026')
    expect(ver({ fecha: '2026-12-22' })).toBe('22 dic 2026')
  })

  it('un reloj adelantado no muestra mañana, y una fecha imposible no se muestra', () => {
    expect(ver({ publicada: '2026-12-24T05:10:00Z' })).toBe('23 dic 2026')
    expect(ver({ fecha: '2026-12-26' })).toBeNull()
    expect(ver({})).toBeNull()
  })

  it('el cambio de año también', () => {
    expect(ver({ publicada: '2027-01-01T02:00:00Z' }, new Date('2027-01-01T03:00:00Z'))).toBe('31 dic 2026')
  })
})
