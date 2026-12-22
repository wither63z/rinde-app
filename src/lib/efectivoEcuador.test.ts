import { describe, expect, it } from 'vitest'
import { calcularVuelto, redondeoCincoCentavos } from './efectivoEcuador'

describe('redondeoCincoCentavos', () => {
  it.each([[0, 0], [1.02, 1], [1.03, 1.05], [1.07, 1.05], [1.08, 1.1], [4.99, 5], [2.35, 2.35], [0.02, 0], [1.025, 1.05]])('%d → %d', (usd, r) => {
    expect(redondeoCincoCentavos(usd)).toBe(r)
  })
  it('datos no válidos: NaN, nunca un importe', () => {
    for (const malo of [Number.NaN, -1, Number.POSITIVE_INFINITY]) expect(redondeoCincoCentavos(malo)).toBeNaN()
  })
})

describe('calcularVuelto', () => {
  const piezas = (total: number, pago: number) => {
    const r = calcularVuelto(total, pago)
    if (!r.ok) throw new Error(r.mensaje)
    return r.desglose.map((p) => [p.cantidad, p.valor])
  }
  it('usa todas las piezas, de mayor a menor', () => {
    expect(piezas(0, 36.91)).toEqual([[1, 20], [1, 10], [1, 5], [1, 1], [1, 0.5], [1, 0.25], [1, 0.1], [1, 0.05], [1, 0.01]])
  })
  it('sin errores de coma flotante', () => {
    expect(calcularVuelto(0.1 + 0.2, 1)).toMatchObject({ ok: true, vuelto: 0.7 })
    expect(calcularVuelto(1.1, 20)).toMatchObject({ ok: true, vuelto: 18.9 })
    expect(piezas(4.35, 20)).toEqual([[1, 10], [1, 5], [1, 0.5], [1, 0.1], [1, 0.05]])
  })
  it('distingue billete y moneda: el $1 es moneda', () => {
    const r = calcularVuelto(4, 10)
    expect(r.ok && r.desglose.map((p) => p.tipo)).toEqual(['billete', 'moneda'])
  })
  it('pago exacto: sin vuelto', () => expect(calcularVuelto(7.45, 7.45)).toEqual({ ok: true, vuelto: 0, desglose: [] }))
  it('pago insuficiente: dice cuánto falta', () => {
    expect(calcularVuelto(10.2, 10)).toMatchObject({ ok: false, motivo: 'pago_insuficiente', falta: 0.2 })
  })
  it('datos no válidos', () => {
    for (const [t, p] of [[Number.NaN, 5], [5, Number.NaN], [-1, 5], [5, 1e9]] as const) {
      expect(calcularVuelto(t, p)).toMatchObject({ ok: false, motivo: 'datos_invalidos' })
    }
  })
  it('para cada centavo hasta $25: suma exacta y mínima cantidad de piezas', () => {
    const valores = [2000, 1000, 500, 100, 50, 25, 10, 5, 1]
    const minimo = [0]
    for (let c = 1; c <= 2500; c++) minimo.push(1 + Math.min(...valores.filter((v) => v <= c).map((v) => minimo[c - v] ?? Infinity)))
    for (let c = 0; c <= 2500; c++) {
      const r = calcularVuelto(0, c / 100)
      if (!r.ok) throw new Error(r.mensaje)
      expect(r.desglose.reduce((s, p) => s + Math.round(p.valor * 100) * p.cantidad, 0)).toBe(c)
      expect(r.desglose.reduce((s, p) => s + p.cantidad, 0)).toBe(minimo[c])
    }
  })
})
