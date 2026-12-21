import { describe, expect, it } from 'vitest'
import { matchesSearch, normalizeText } from './normalizeText'

describe('normalizeText', () => {
  it('quita tildes, mayúsculas y espacios repetidos', () => expect(normalizeText('  Detergénte   LÍQUIDO ')).toBe('detergente liquido'))
})
describe('matchesSearch', () => {
  it('fragmento exacto, error de tecleo y vacío', () => {
    expect(matchesSearch('Café Demo', 'afe de')).toBe(true)
    expect(matchesSearch('Detergente Demo', 'detergemte')).toBe(true)
    expect(matchesSearch('Café Demo', '')).toBe(true)
    expect(matchesSearch('Café Demo', 'arroz')).toBe(false)
  })
})
