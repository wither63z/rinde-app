import { expect, test } from 'vitest'
import { leerMonto, leerCantidad } from './decimal'
import { importarTexto } from './listaTexto'

test('precios de teclado y portapapeles', () => {
  for (const v of ['2,50', '2.50', ' $ 2,50 ', 2.5]) expect(leerMonto(v)).toBe(2.5)
  expect(leerMonto(',50')).toBe(0.5)
  expect(leerMonto('0')).toBe(0)
  expect(leerCantidad('0,125')).toBe(0.125)
  for (const v of ['2,', '2.', '2.5,0', '2,5.0', '2 50', '', '-2', '1e3', '1,000', '1.000', '0x10']) {
    expect(leerMonto(v)).toBeNaN()
    expect(leerCantidad(v)).toBeNaN()
  }
  expect(importarTexto('- Arroz: $2,500', String).ok).toBe(false)
})
