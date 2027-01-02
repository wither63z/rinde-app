import { describe, expect, it } from 'vitest'
import { nuevoEscaneoSchema } from '../schemas/cola.schemas'
import { escaneoGuardadoSchema } from '../schemas/guardado.schemas'
import type { Scan } from '../types/repositorio'
import { compararConHistorial, evaluarDuelo } from './evaluarDuelo'
import type { ProductoDuelo } from './motor.types'
import { IVA_INCLUIDO, SIN_PROMO, type Promo } from './promosIva'
import { detectarReduflacion } from './reduflacion'

/** Un 3×2 guardado no debe parecer reduflación al ver después un solo envase. Datos 100 % ficticios. */
const bolsa = (quantity = 200, price = 1.2): ProductoDuelo => ({ product_name: 'Fideo Demo 200 g', price, quantity, unidad: 'g' })
const otro: ProductoDuelo = { product_name: 'Fideo Otro Demo', price: 2, quantity: 400, unidad: 'g' }

function duelo(promoA: Promo, a = bolsa(), historial: Scan[] = []) {
  const r = evaluarDuelo({ productoA: a, productoB: otro, promo: { A: promoA, B: SIN_PROMO }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO }, historial: { scans: historial, alertas: [] } })
  if (!r.ok) throw new Error(r.mensaje)
  return r
}

/** Lo mismo que guarda la app (AccionesResultado y el formulario Manual guardan `compra`). */
function guardar3x2(): Scan {
  const r = duelo({ tipo: '3x2' })
  return { id: 'demo-3x2', created_at: '2026-12-20T10:00:00Z', product_a: r.a.compra, product_b: r.b.compra, unit: r.unit, winner: r.ganador, savings_percent: r.ahorroPercent, source: 'ia' }
}

describe('3×2 de tres bolsas de 200 g', () => {
  it('guarda la compra completa con su precio efectivo y aparte el contenido de un envase', () => {
    const { product_a } = guardar3x2()
    expect(product_a).toMatchObject({ quantity: 600, price: 2.4, package_quantity: 200, unit: 'g' })
    expect(product_a.price / product_a.quantity).toBeCloseTo(0.004, 12)
  })

  it('una bolsa idéntica después no avisa que trae 66,67 % menos', () => {
    const historial = [guardar3x2()]
    expect(duelo(SIN_PROMO, bolsa(), historial).reduflacion).toBeNull()
    expect(compararConHistorial(bolsa(), SIN_PROMO, IVA_INCLUIDO, { scans: historial, alertas: [] })?.reduflacion).toBeNull()
  })

  it('sigue avisando si la bolsa de verdad trae menos (180 g frente a 200 g)', () => {
    const r = duelo(SIN_PROMO, bolsa(180), [guardar3x2()]).reduflacion
    expect(r).toMatchObject({ cantidadAnterior: 200, cantidadActual: 180, fuente: 'historial' })
    expect(r?.porcentajePerdido).toBeCloseTo(10, 9)
  })

  it('frente al historial conserva el precio efectivo: 1,20 por 200 g cuesta 50 % más que el 3×2', () => {
    const r = compararConHistorial(bolsa(), SIN_PROMO, IVA_INCLUIDO, { scans: [guardar3x2()], alertas: [] })
    expect(r?.costoAnterior).toBeCloseTo(0.004, 12)
    expect(r?.cambioPercent).toBeCloseTo(50, 9)
  })
})

describe('registros anteriores sin contenido por envase', () => {
  const antiguo: Scan = {
    id: 'demo-antiguo', created_at: '2026-11-01T10:00:00Z', unit: 'g', winner: 'A', savings_percent: 10, source: 'manual',
    product_a: { product_name: 'Fideo Demo 200 g', price: 2.4, quantity: 600, unit: 'g' },
    product_b: { product_name: 'Fideo Otro Demo', price: 2, quantity: 400, unit: 'g' },
  }

  it('no se adivina su envase: no cuentan para reduflación', () => {
    expect(detectarReduflacion({ product_name: 'Fideo Demo 200 g', price: 1.2, quantity: 200, unit: 'g' }, [antiguo], [])).toBeNull()
  })

  it('siguen sirviendo para el precio por unidad', () => {
    const r = compararConHistorial(bolsa(), SIN_PROMO, IVA_INCLUIDO, { scans: [antiguo], alertas: [] })
    expect(r?.cambioPercent).toBeCloseTo(50, 9)
  })
})

describe('el contenido por envase se conserva al guardar', () => {
  const { product_a, product_b } = guardar3x2()
  const base = { product_a, product_b, unit: 'g', winner: 'A', savings_percent: 10, source: 'ia' }

  it('en la cola sin red', () => {
    const r = nuevoEscaneoSchema.parse(base)
    expect(r.product_a.package_quantity).toBe(200)
  })

  it('en la copia del teléfono; un valor dañado queda como desconocido', () => {
    const fila = { ...base, id: 'demo', created_at: '2026-12-20T10:00:00Z' }
    expect(escaneoGuardadoSchema.parse(fila).product_a.package_quantity).toBe(200)
    const danado = { ...fila, product_a: { ...product_a, package_quantity: 'doscientos' } }
    expect(escaneoGuardadoSchema.parse(danado).product_a.package_quantity).toBeUndefined()
  })
})
