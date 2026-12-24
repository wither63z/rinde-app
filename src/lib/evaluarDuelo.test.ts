import { describe, expect, it } from 'vitest'
import type { Scan } from '../types/repositorio'
import { compararConHistorial, evaluarDuelo, type EntradaDuelo, type ProductoDuelo } from './evaluarDuelo'
import { IVA_INCLUIDO, SIN_PROMO } from './promosIva'

// Datos 100 % ficticios.
const arrozLb: ProductoDuelo = { product_name: 'Arroz Demo 5 lb', price: 3.2, quantity: 5, unidad: 'lb' }
const arrozKg: ProductoDuelo = { product_name: 'Arroz Demo 2 kg', price: 3, quantity: 2, unidad: 'kg' }

function entrada(over: Partial<EntradaDuelo> = {}): EntradaDuelo {
  return {
    productoA: arrozLb, productoB: arrozKg,
    promo: { A: SIN_PROMO, B: SIN_PROMO },
    iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO },
    historial: { scans: [], alertas: [] },
    ...over,
  }
}

describe('evaluarDuelo', () => {
  it('normaliza lb y kg a gramos y decide el ganador', () => {
    const r = evaluarDuelo(entrada())
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.unit).toBe('g')
    expect(r.a.cantidadBase).toBeCloseTo(2267.96, 1)
    // A: 3,20 / 2267,96 g ≈ 0,001411 $/g; B: 3,00 / 2000 g = 0,0015 $/g → gana A.
    expect(r.ganador).toBe('A')
    expect(r.ahorroPercent).toBeCloseTo((0.0015 - 3.2 / 2267.96185) / 0.0015 * 100, 4)
    expect(r.proyeccion4Compras).toBeCloseTo((0.0015 - 3.2 / 2267.96185) * 2267.96185 * 4, 6)
  })

  it('aplica promo e IVA antes de comparar', () => {
    const r = evaluarDuelo(entrada({ promo: { A: SIN_PROMO, B: { tipo: '2x1' } }, iva: { A: IVA_INCLUIDO, B: { tasa: 15, incluido: false } } }))
    if (!r.ok) throw new Error(r.mensaje)
    expect(r.b.paquetes).toBe(2)
    expect(r.b.total).toBeCloseTo(3.45)
    expect(r.b.cantidadBase).toBe(4000)
    expect(r.ganador).toBe('B')
  })

  it('marca la oferta engañosa matemática del envase más grande que no abarata', () => {
    const r = evaluarDuelo(entrada({ productoB: { ...arrozKg, quantity: 5, price: 8 } }))
    if (!r.ok) throw new Error(r.mensaje)
    expect(r.ofertaEnganosa).toMatchObject({ slot: 'B', motivo: 'mayor_tamano' })
  })

  it('cruza el historial para avisar de reduflación (unidad base, sin tildes)', () => {
    const previo: Scan = {
      id: 's', created_at: '2026-12-01T00:00:00Z', unit: 'g', winner: 'A', savings_percent: 1, source: 'manual',
      product_a: { product_name: 'ARROZ demo 2 kg', price: 3, quantity: 2500, unit: 'g', package_quantity: 2500 },
      product_b: { product_name: 'Otro Demo', price: 1, quantity: 100, unit: 'g' },
    }
    const r = evaluarDuelo(entrada({ productoB: { ...arrozKg, product_name: 'Arroz Démo 2 kg' }, historial: { scans: [previo], alertas: [] } }))
    if (!r.ok) throw new Error(r.mensaje)
    expect(r.reduflacion).toMatchObject({ cantidadAnterior: 2500, cantidadActual: 2000 })
    expect(r.reduflacion?.porcentajePerdido).toBeCloseTo(20)
  })

  it('empate: sin ahorro ni proyección', () => {
    const r = evaluarDuelo(entrada({ productoA: { ...arrozKg, product_name: 'Arroz Demo B' } }))
    if (!r.ok) throw new Error(r.mensaje)
    expect(r).toMatchObject({ ganador: 'empate', ahorroPercent: 0, proyeccion4Compras: 0 })
  })

  it('descuento de afiliado: promo, luego descuento, luego IVA; la cantidad no cambia', () => {
    const r = evaluarDuelo(entrada({
      productoB: { ...arrozKg, descuentoPercent: 10 }, promo: { A: SIN_PROMO, B: { tipo: '2x1' } }, iva: { A: IVA_INCLUIDO, B: { tasa: 15, incluido: false } },
    }))
    if (!r.ok) throw new Error(r.mensaje)
    expect(r.b.total).toBeCloseTo(3 * 0.9 * 1.15)
    expect(r.b.cantidadBase).toBe(4000)
    expect(r.a.total).toBe(3.2)
  })

  it('un descuento fuera de 0 a 90 % no se calcula: explica el motivo', () => {
    expect(evaluarDuelo(entrada({ productoA: { ...arrozLb, descuentoPercent: 95 } }))).toMatchObject({ ok: false, motivo: 'promo_invalida' })
  })

  it('explica por qué no puede comparar', () => {
    expect(evaluarDuelo(entrada({ productoB: { ...arrozKg, unidad: 'l' } }))).toMatchObject({ ok: false, motivo: 'unidades_distintas' })
    expect(evaluarDuelo(entrada({ productoA: { ...arrozLb, quantity: 0 } }))).toMatchObject({ ok: false, motivo: 'datos_invalidos' })
    expect(evaluarDuelo(entrada({ promo: { A: { tipo: 'lleva_n_por_x', n: 0, precioTotal: 2 }, B: SIN_PROMO } }))).toMatchObject({ ok: false, motivo: 'promo_invalida' })
  })
})

describe('compararConHistorial (un solo producto)', () => {
  const guardado = (fecha: string, precio: number): Scan => ({
    id: fecha, created_at: fecha, unit: 'g', winner: 'A', savings_percent: 0, source: 'manual',
    product_a: { product_name: 'ARROZ demo 2 kg', price: precio, quantity: 2000, unit: 'g' },
    product_b: { product_name: 'Otro ficticio', price: 1, quantity: 1000, unit: 'g' },
  })

  it('usa el registro más reciente con el mismo nombre (sin tildes ni mayúsculas)', () => {
    const historial = { scans: [guardado('2026-01-01T00:00:00Z', 2), guardado('2026-03-01T00:00:00Z', 2.5)], alertas: [] }
    const r = compararConHistorial(arrozKg, SIN_PROMO, IVA_INCLUIDO, historial)
    expect(r?.fecha).toBe('2026-03-01T00:00:00Z')
    // Antes 2,50 / 2000 g; ahora 3,00 / 2000 g → 20 % más caro.
    expect(r?.cambioPercent).toBeCloseTo(20, 6)
  })

  it('devuelve null si no hay un producto coincidente', () => {
    expect(compararConHistorial(arrozLb, SIN_PROMO, IVA_INCLUIDO, { scans: [], alertas: [] })).toBeNull()
  })

  it('compara el precio de hoy ya con el descuento de afiliado', () => {
    const historial = { scans: [guardado('2026-03-01T00:00:00Z', 3)], alertas: [] }
    expect(compararConHistorial({ ...arrozKg, descuentoPercent: 10 }, SIN_PROMO, IVA_INCLUIDO, historial)?.cambioPercent).toBeCloseTo(-10, 6)
  })
})
