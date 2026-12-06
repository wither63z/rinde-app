import { describe, expect, it } from 'vitest'
import { costoUnitario, dinero, numero } from './formato'

const limpio = (s: string) => s.replace(/\s/g, '')

describe('formato es-EC', () => {
  it('usa coma decimal y símbolo $', () => {
    expect(limpio(dinero(4.5))).toBe('$4,50')
    expect(limpio(costoUnitario(0.225))).toBe('$0,225')
    expect(limpio(costoUnitario(1.5))).toBe('$1,50')
    expect(numero(2.5)).toBe('2,5')
  })
})
