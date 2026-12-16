import { describe, expect, it } from 'vitest'
import { costoComparable } from './costoComparable'

describe('costoComparable', () => {
  it('gramos y mililitros por 100', () => {
    expect(costoComparable(0.0054, 'g')).toEqual({ valor: 0.54, por: '100 g' })
    expect(costoComparable(0.0032, 'ml').por).toBe('100 ml')
  })
  it('unidades y usos se quedan por unidad', () => {
    expect(costoComparable(0.25, 'unidades')).toEqual({ valor: 0.25, por: 'unidad' })
    expect(costoComparable(0.1, 'usos').por).toBe('uso')
  })
})
