import { describe, expect, it } from 'vitest'
import { cabenEnPeticion, huellaFotos } from './hashImagen'

const f = (base64: string) => ({ base64, mimeType: 'image/jpeg' })

describe('huellaFotos', () => {
  it('misma foto, misma huella; 16 caracteres hex', () => {
    expect(huellaFotos([f('QUJD')])).toBe(huellaFotos([f('QUJD')]))
    expect(huellaFotos([f('QUJD')])).toMatch(/^[0-9a-f]{16}$/)
  })
  it('cambia con un solo carácter, con el orden y con el tipo', () => {
    expect(huellaFotos([f('QUJD')])).not.toBe(huellaFotos([f('QUJE')]))
    expect(huellaFotos([f('AA'), f('BB')])).not.toBe(huellaFotos([f('BB'), f('AA')]))
    expect(huellaFotos([f('QUJD')])).not.toBe(huellaFotos([{ base64: 'QUJD', mimeType: 'image/png' }]))
  })
})

describe('cabenEnPeticion', () => {
  it('respeta el límite de 2 000 000 caracteres por foto', () => {
    expect(cabenEnPeticion([f('a'.repeat(2_000_000)), f('a'.repeat(400_000))])).toBe(true)
    expect(cabenEnPeticion([f('a'.repeat(400_000)), f('a'.repeat(2_000_001))])).toBe(false)
  })
})
