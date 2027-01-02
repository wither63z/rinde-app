import { describe, expect, it } from 'vitest'
import { evaluarDuelo } from './evaluarDuelo'
import type { DueloEvaluado, ProductoDuelo } from './motor.types'
import { IVA_INCLUIDO, SIN_PROMO, type ConfigIva, type Promo } from './promosIva'
import type { UnidadLocal } from './unidadesEcuador'

/**
 * Propiedades del motor con cientos de duelos generados (semilla fija: el mismo caso falla siempre igual).
 * Datos 100 % ficticios.
 */
function generador(semilla: number) {
  let s = semilla >>> 0
  const azar = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const entre = (min: number, max: number) => min + azar() * (max - min)
  const de = <T,>(lista: readonly T[]): T => lista[Math.floor(azar() * lista.length)] as T
  return { azar, entre, de }
}

const PROMOS: readonly Promo[] = [SIN_PROMO, { tipo: '2x1' }, { tipo: '3x2' }, { tipo: 'segunda_50' }]
const IVAS: readonly ConfigIva[] = [IVA_INCLUIDO, { tasa: 15, incluido: false }, { tasa: 0, incluido: false }]
const CASOS = 400

interface Caso { a: ProductoDuelo; b: ProductoDuelo; promo: { A: Promo; B: Promo }; iva: { A: ConfigIva; B: ConfigIva } }

function casos(semilla: number): Caso[] {
  const g = generador(semilla)
  return Array.from({ length: CASOS }, (_, i) => {
    const p = (letra: string): ProductoDuelo => ({
      product_name: `Demo ${letra}${i}`, price: Math.round(g.entre(0.1, 40) * 100) / 100,
      quantity: Math.round(g.entre(1, 5000)), unidad: 'g', descuentoPercent: g.azar() < 0.2 ? Math.round(g.entre(0, 90)) : 0,
    })
    return { a: p('A'), b: p('B'), promo: { A: g.de(PROMOS), B: g.de(PROMOS) }, iva: { A: g.de(IVAS), B: g.de(IVAS) } }
  })
}

function evaluar(c: Caso): DueloEvaluado {
  const r = evaluarDuelo({ productoA: c.a, productoB: c.b, promo: c.promo, iva: c.iva, historial: { scans: [], alertas: [] } })
  if (!r.ok) throw new Error(`${r.motivo}: ${JSON.stringify(c)}`)
  return r
}

const INVERSO = { A: 'B', B: 'A', empate: 'empate' } as const
/** La misma cantidad escrita en otra unidad local equivalente. */
const EN_OTRA_UNIDAD: Record<'g' | 'ml', { unidad: UnidadLocal; factor: number }> = { g: { unidad: 'kg', factor: 1000 }, ml: { unidad: 'l', factor: 1000 } }

describe(`propiedades del motor (${CASOS} duelos por semilla)`, () => {
  for (const semilla of [1, 2024, 77]) {
    it(`semilla ${semilla}: cambiar g por kg (o ml por L) no cambia el ganador ni el ahorro`, () => {
      for (const c of casos(semilla)) {
        for (const base of ['g', 'ml'] as const) {
          const enBase = { ...c, a: { ...c.a, unidad: base }, b: { ...c.b, unidad: base } }
          const otra = EN_OTRA_UNIDAD[base]
          const convertido = { ...enBase, a: { ...enBase.a, quantity: enBase.a.quantity / otra.factor, unidad: otra.unidad } }
          const [x, y] = [evaluar(enBase), evaluar(convertido)]
          expect(y.ganador).toBe(x.ganador)
          expect(y.ahorroPercent).toBeCloseTo(x.ahorroPercent, 6)
        }
      }
    })

    it(`semilla ${semilla}: intercambiar A y B invierte el ganador y deja igual el ahorro`, () => {
      for (const c of casos(semilla)) {
        const ida = evaluar(c)
        const vuelta = evaluar({ a: c.b, b: c.a, promo: { A: c.promo.B, B: c.promo.A }, iva: { A: c.iva.B, B: c.iva.A } })
        expect(vuelta.ganador).toBe(INVERSO[ida.ganador])
        expect(vuelta.ahorroPercent).toBeCloseTo(ida.ahorroPercent, 9)
      }
    })

    it(`semilla ${semilla}: una promoción no da un ahorro imposible ni paga más que sin promoción`, () => {
      for (const c of casos(semilla)) {
        const r = evaluar(c)
        expect(r.ahorroPercent).toBeGreaterThanOrEqual(0)
        expect(r.ahorroPercent).toBeLessThan(100)
        for (const [lado, p] of [[r.a, c.a], [r.b, c.b]] as const) {
          expect(Number.isFinite(lado.costoUnitario) && lado.costoUnitario > 0).toBe(true)
          // Lo que se paga por la compra nunca supera llevar los mismos paquetes a precio de cartel con IVA.
          expect(lado.total).toBeLessThanOrEqual(p.price * lado.paquetes * 1.15 + 1e-9)
          expect(lado.cantidadBase).toBeCloseTo(p.quantity * lado.paquetes, 9)
        }
        if (r.ganador !== 'empate') {
          const [gana, pierde] = r.ganador === 'A' ? [r.a, r.b] : [r.b, r.a]
          expect(gana.costoUnitario).toBeLessThan(pierde.costoUnitario)
        }
      }
    })

    it(`semilla ${semilla}: muestra lo que se paga hoy en cada lado, no solo el costo por unidad`, () => {
      for (const c of casos(semilla)) {
        const r = evaluar(c)
        for (const lado of [r.a, r.b]) {
          expect(lado.compra.price).toBe(lado.total)
          expect(lado.total).toBeCloseTo(lado.costoUnitario * lado.cantidadBase, 9)
        }
      }
    })
  }

  it('una promoción nunca compara cantidades incompatibles', () => {
    for (const promo of PROMOS) {
      const r = evaluarDuelo({
        productoA: { product_name: 'Demo líquido', price: 2, quantity: 1, unidad: 'l' }, productoB: { product_name: 'Demo polvo', price: 2, quantity: 1, unidad: 'kg' },
        promo: { A: promo, B: promo }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO }, historial: { scans: [], alertas: [] },
      })
      expect(r).toMatchObject({ ok: false, motivo: 'unidades_distintas' })
    }
  })
})
