import { describe, expect, it } from 'vitest'
import type { RegistroCodigo } from '../schemas/codigos.schemas'
import type { Scan } from '../types/repositorio'
import { buscarPorCodigo, cambioFrenteAnterior, codigoValido, haceCuanto } from './buscarPorCodigo'

const AHORA = new Date('2026-05-10T12:00:00Z')
const reg: RegistroCodigo = { codigo: '7861234567898', nombreNormalizado: 'galletas demo 400 g', nombre: 'Galletas Demo 400 g', ultimoPrecio: 2, cantidad: 400, unidad: 'g', fecha: '2026-05-07T12:00:00Z' }
const scan = (fecha: string, price: number): Scan => ({
  id: fecha, created_at: fecha, unit: 'g', winner: 'A', savings_percent: 5, source: 'manual',
  product_a: { product_name: 'Galletas Demo 400 g', price, quantity: 400, unit: 'g' },
  product_b: { product_name: 'Otra Demo', price: 3, quantity: 400, unit: 'g' },
})

describe('codigoValido', () => {
  it('verifica el dígito de control EAN-13, EAN-8 y UPC-A', () => {
    expect(codigoValido('7861234567898')).toBe(true)
    expect(codigoValido('7861234567890')).toBe(false)
    expect(codigoValido('96385074')).toBe(true)
    expect(codigoValido('036000291452')).toBe(true)
    expect(codigoValido('12345')).toBe(false)
  })
})

describe('haceCuanto', () => {
  it.each([['2026-05-10T08:00:00Z', 'hoy'], ['2026-05-09T10:00:00Z', 'ayer'], ['2026-05-07T12:00:00Z', 'hace 3 días'], ['2026-04-20T12:00:00Z', 'hace 2 semanas'], ['2026-01-01T12:00:00Z', 'hace 4 meses']])('%s → %s', (f, t) => {
    expect(haceCuanto(f, AHORA)).toBe(t)
  })
})

describe('buscarPorCodigo', () => {
  it('devuelve el registro del código con su costo por unidad', () => {
    expect(buscarPorCodigo(reg.codigo, [], [reg], AHORA)).toMatchObject({ precio: 2, fechaTexto: 'hace 3 días', costoUnitario: 0.005, origen: 'codigo' })
  })
  it('prefiere un duelo guardado más reciente del mismo producto', () => {
    const r = buscarPorCodigo(reg.codigo, [scan('2026-05-09T12:00:00Z', 2.2), scan('2026-05-01T12:00:00Z', 1.5)], [reg], AHORA)
    expect(r).toMatchObject({ precio: 2.2, fechaTexto: 'ayer', origen: 'duelo' })
  })
  it('no mezcla dos tamaños con el mismo nombre y unidad', () => {
    const otro = { ...reg, codigo: '96385074', cantidad: 250, ultimoPrecio: 1.2 }
    const nuevo = scan('2026-05-09T12:00:00Z', 2.2)
    expect(buscarPorCodigo(otro.codigo, [nuevo], [reg, otro], AHORA)).toMatchObject({
      precio: 1.2, cantidad: 250, origen: 'codigo',
    })
    expect(buscarPorCodigo(reg.codigo, [nuevo], [reg, otro], AHORA)).toMatchObject({
      precio: 2.2, cantidad: 400, origen: 'duelo',
    })
  })
  it('no elige un precio arbitrario al encontrar ofertas distintas del mismo tamaño', () => {
    const nuevo = scan('2026-05-09T12:00:00Z', 2.2)
    nuevo.product_b = { ...nuevo.product_a, price: 1.8 }
    expect(buscarPorCodigo(reg.codigo, [nuevo], [reg], AHORA)).toMatchObject({ precio: 2, origen: 'codigo' })
  })
  it('código desconocido → null', () => expect(buscarPorCodigo('96385074', [], [reg], AHORA)).toBeNull())
})

describe('cambioFrenteAnterior', () => {
  it('sube 10 % si hoy cuesta 2,20 por los mismos 400 g', () => {
    const r = buscarPorCodigo(reg.codigo, [], [reg], AHORA)
    expect(r && cambioFrenteAnterior(r, 2.2, 400)).toBeCloseTo(10)
    expect(r && cambioFrenteAnterior(r, 0, 400)).toBeNull()
  })
})
