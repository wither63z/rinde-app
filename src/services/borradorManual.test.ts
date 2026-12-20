import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { borrarBorrador, CLAVE_BORRADOR, guardarBorrador, leerBorrador } from './borradorManual'

describe('borradorManual', () => {
  const m = new Map<string, string>()
  beforeEach(() => {
    m.clear()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('guarda y recupera lo escrito (datos ficticios)', () => {
    guardarBorrador({ productA: { product_name: 'Arroz demo', price: 1.2, quantity: 1000, unit: 'g' }, productB: { unit: 'g' } })
    expect(leerBorrador()?.productA).toEqual({ product_name: 'Arroz demo', price: 1.2, quantity: 1000, unit: 'g' })
  })

  it('un formulario vacío no deja borrador y borrar lo limpia', () => {
    guardarBorrador({ productA: { unit: 'g' }, productB: { unit: 'g' } })
    expect(m.has(CLAVE_BORRADOR)).toBe(false)
    guardarBorrador({ productA: { price: 2 }, productB: {} })
    borrarBorrador()
    expect(leerBorrador()).toBeNull()
  })

  it('ignora datos dañados o manipulados', () => {
    m.set(CLAVE_BORRADOR, '{roto')
    expect(leerBorrador()).toBeNull()
    m.set(CLAVE_BORRADOR, JSON.stringify({ productA: { price: 'mucho', unit: 'toneladas' }, productB: { quantity: 3 } }))
    expect(leerBorrador()).toEqual({ productA: {}, productB: { quantity: 3 } })
  })
})
