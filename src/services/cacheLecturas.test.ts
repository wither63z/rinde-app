import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_LECTURAS, guardarLectura, lecturaEnCache } from './cacheLecturas'
import type { AiScanResponse } from '../schemas/rinde.schemas'

const lectura: AiScanResponse = { products: [{ product_name: 'Arroz Demo', price: 1.5, quantity: 1000, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' }] }

describe('cacheLecturas', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('devuelve la lectura de la misma huella dentro de 24 h', () => {
    guardarLectura('abc', lectura, 1_000)
    expect(lecturaEnCache('abc', 1_000 + 3_600_000)).not.toBeNull()
    expect(lecturaEnCache('otra', 2_000)).toBeNull()
  })
  it('vence a las 24 h', () => {
    guardarLectura('abc', lectura, 0)
    expect(lecturaEnCache('abc', 24 * 3_600_000 + 1)).toBeNull()
  })
  it('ignora datos manipulados que no pasan el esquema', () => {
    localStorage.setItem(CLAVE_LECTURAS, JSON.stringify([{ huella: 'x', fecha: 0, lectura: { products: 'nada' } }]))
    expect(lecturaEnCache('x', 1)).toBeNull()
  })
  it('conserva como máximo 20 entradas', () => {
    for (let i = 0; i < 25; i++) guardarLectura(`h${i}`, lectura, 1_000 + i)
    expect((JSON.parse(localStorage.getItem(CLAVE_LECTURAS) ?? '[]') as unknown[]).length).toBe(20)
    expect(lecturaEnCache('h0', 2_000)).toBeNull()
  })
})
