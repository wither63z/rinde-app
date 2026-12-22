import { describe, expect, it } from 'vitest'
import { calcularVuelto } from './efectivoEcuador'
import { evaluarDuelo } from './evaluarDuelo'
import type { ProductoDuelo } from './motor.types'
import { IVA_INCLUIDO, SIN_PROMO } from './promosIva'
import type { UnidadLocal } from './unidadesEcuador'

/** Integración de v2: del cartel (con su unidad) al veredicto, pasando por todo el motor. Datos ficticios. */
const p = (price: number, quantity: number, unidad: UnidadLocal, extra: Partial<ProductoDuelo> = {}): ProductoDuelo =>
  ({ product_name: 'Producto Demo', price, quantity, unidad, ...extra })
const duelo = (productoA: ProductoDuelo, productoB: ProductoDuelo) => evaluarDuelo({
  productoA, productoB, promo: { A: SIN_PROMO, B: SIN_PROMO }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO }, historial: { scans: [], alertas: [] },
})
function valido(a: ProductoDuelo, b: ProductoDuelo) {
  const r = duelo(a, b)
  if (!r.ok) throw new Error(r.mensaje)
  return r
}

describe('unidades compatibles', () => {
  it.each([
    ['500 g frente a 1 kg', p(1.5, 500, 'g'), p(2.4, 1, 'kg'), 'g', 0.003, 0.0024, 'B', 20],
    ['1,5 kg frente a 750 g', p(3, 1.5, 'kg'), p(1.8, 750, 'g'), 'g', 0.002, 0.0024, 'A', 16.6667],
    ['900 ml frente a 1 L', p(1.8, 900, 'ml'), p(1.9, 1, 'l'), 'ml', 0.002, 0.0019, 'B', 5],
    ['1,5 L frente a 500 ml', p(1.2, 1.5, 'l'), p(0.5, 500, 'ml'), 'ml', 0.0008, 0.001, 'A', 20],
  ] as const)('%s', (_, a, b, unit, costoA, costoB, ganador, ahorro) => {
    const r = valido(a, b)
    expect(r).toMatchObject({ unit, ganador })
    expect(r.a.costoUnitario).toBeCloseTo(costoA, 9)
    expect(r.b.costoUnitario).toBeCloseTo(costoB, 9)
    expect(r.ahorroPercent).toBeCloseTo(ahorro, 3)
  })
  it.each([
    ['1 kg = 1000 g', p(2, 1, 'kg'), p(2, 1000, 'g')],
    ['0,1 kg y 0,2 kg al mismo costo', p(0.3, 0.1, 'kg'), p(0.6, 200, 'g')],
    ['1 L = 1000 ml', p(1.1, 1, 'l'), p(1.1, 1000, 'ml')],
  ])('%s: empate, sin ahorro inventado', (_, a, b) => {
    expect(valido(a, b)).toMatchObject({ ganador: 'empate', ahorroPercent: 0 })
  })
  it('cambiar A por B cambia el ganador, no el ahorro', () => {
    const [a, b] = [p(1.5, 500, 'g'), p(2.4, 1, 'kg')]
    const [ida, vuelta] = [valido(a, b), valido(b, a)]
    expect([ida.ganador, vuelta.ganador]).toEqual(['B', 'A'])
    expect(vuelta.ahorroPercent).toBe(ida.ahorroPercent)
  })
  it('lo que se guarda queda en unidad base', () => {
    expect(valido(p(2.4, 1, 'kg'), p(1.5, 500, 'g')).a.compra).toMatchObject({ price: 2.4, quantity: 1000, unit: 'g' })
  })
})

describe('unidades sin equivalencia: no hay ganador', () => {
  const g = p(2, 500, 'g')
  it.each([
    ['g y ml', g, p(1, 500, 'ml')], ['kg y L', p(2, 1, 'kg'), p(1, 1, 'l')], ['ml y g', p(1, 500, 'ml'), g],
    ['lb y galón', p(2, 1, 'lb'), p(1, 1, 'galon')], ['g y usos', g, p(1, 20, 'usos')], ['usos y unidades', p(1, 20, 'usos'), p(1, 20, 'unidades')],
  ])('%s', (_, a, b) => {
    const r = duelo(a, b)
    expect(r).toMatchObject({ ok: false, motivo: 'unidades_distintas' })
    expect(r).not.toHaveProperty('ganador')
  })
  it('un descuento no vuelve comparables a g y ml', () => {
    expect(duelo(p(2, 500, 'g', { descuentoPercent: 20 }), p(1, 500, 'ml')).ok).toBe(false)
  })
})

describe('falta un dato: no hay ganador', () => {
  it.each([['sin precio', Number.NaN, 500], ['precio 0', 0, 500], ['sin cantidad', 2, Number.NaN], ['cantidad 0', 2, 0]])('%s', (_, precio, cantidad) => {
    for (const r of [duelo(p(precio, cantidad, 'g'), p(1, 1, 'kg')), duelo(p(1, 1, 'kg'), p(precio, cantidad, 'g'))]) {
      expect(r).toMatchObject({ ok: false, motivo: 'datos_invalidos' })
    }
  })
})

it('del cartel a la caja: descuento, veredicto y vuelto', () => {
  const r = valido(p(5, 1, 'kg', { descuentoPercent: 10 }), p(2.4, 500, 'g'))
  expect(r).toMatchObject({ ganador: 'A', a: { total: 4.5 } })
  expect(calcularVuelto(r.a.total, 10)).toMatchObject({ ok: true, vuelto: 5.5 })
})

/** Caso de aceptación acordado con el frontend (issue 43). Aquí solo la aritmética; los datos los declara la persona. */
describe('spray de $6 y 150 ml frente a barra de $4 y 50 g', () => {
  const barra = p(4, 50, 'g')
  it('tal como vienen no se comparan', () => {
    expect(duelo(p(6, 150, 'ml'), barra)).toMatchObject({ ok: false, motivo: 'unidades_distintas' })
  })
  it('con 150 g declarados gana el spray: $40 frente a $80 por kg', () => {
    const r = valido(p(6, 150, 'g'), barra)
    expect(r.ganador).toBe('A')
    expect([r.a.costoUnitario * 1000, r.b.costoUnitario * 1000].map((n) => Math.round(n * 1e6) / 1e6)).toEqual([40, 80])
  })
  it('si duran 15 y 20 días gana la barra: $0,40 frente a $0,20 por día', () => {
    const r = valido(p(6, 15, 'usos'), p(4, 20, 'usos'))
    expect([r.ganador, r.a.costoUnitario, r.b.costoUnitario]).toEqual(['B', 0.4, 0.2])
  })
})
