import { describe, expect, it } from 'vitest'
import { coincideAproximado, distanciaAcotada, erroresPermitidos } from './busquedaAproximada'

describe('distanciaAcotada', () => {
  it.each([
    ['arroz', 'arroz', 0], ['arroz', 'aroz', 1], ['arroz', 'arros', 1], ['arroz', 'arrooz', 1],
    ['detergente', 'deterjemte', 2], ['', 'ab', 2], ['ab', '', 2],
  ])('%s / %s = %d', (a, b, n) => expect(distanciaAcotada(a, b, 3)).toBe(n))
  it('se detiene en máximo + 1', () => {
    expect(distanciaAcotada('arroz', 'fideo', 1)).toBe(2)
    expect(distanciaAcotada('sal', 'detergente', 2)).toBe(3)
    expect(distanciaAcotada('a', 'b', 0)).toBe(1)
  })
  it('da lo mismo en cualquier orden', () => {
    expect(distanciaAcotada('azucar', 'asucra', 5)).toBe(distanciaAcotada('asucra', 'azucar', 5))
  })
})

describe('coincideAproximado', () => {
  const texto = 'Detergente Líquido Demo 500 g · Supermercado Ficticio'
  it('límites de largo: 3, 4, 6 y 7 letras', () => {
    expect([3, 4, 6, 7].map(erroresPermitidos)).toEqual([0, 1, 1, 2])
  })
  it('sin tildes, sin mayúsculas y por fragmento', () => {
    for (const q of ['', '  ', 'LIQUIDO', 'líquído', 'gente liq', 'demo 500']) expect(coincideAproximado(texto, q)).toBe(true)
  })
  it.each(['detergemte', 'deterjente', 'deterjemte', 'likuido', 'demo detergente'])('perdona el tecleo: %s', (q) => {
    expect(coincideAproximado(texto, q)).toBe(true)
  })
  it.each(['deterxxxte', 'dxmx', 'shampoo', 'detergente quito'])('no inventa coincidencias: %s', (q) => {
    expect(coincideAproximado(texto, q)).toBe(false)
  })
  it('las palabras cortas y los números deben ser exactos', () => {
    expect(coincideAproximado('Pan Demo', 'pin')).toBe(false)
    expect(coincideAproximado('Arroz 5000 g', '6000')).toBe(false)
    expect(coincideAproximado('Arroz Demo 2 kg', 'arros 2 kg')).toBe(true)
    expect(coincideAproximado('Arroz Demo 2 kg', 'arros 5 kg')).toBe(false)
  })
  it('solo signos no coincide con nada, salvo que estén en el texto', () => {
    expect(coincideAproximado('Arroz', '???')).toBe(false)
    expect(coincideAproximado('¿Arroz???', '???')).toBe(true)
  })
})
