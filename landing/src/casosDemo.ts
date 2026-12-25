import { offlineComparisons } from '../../src/data/offlineComparisons'
import { calculateRealCost } from '../../src/lib/calculateRealCost'
import { dinero } from '../../src/lib/formato'
import { evaluarDuelo } from '../../src/lib/evaluarDuelo'
import { IVA_INCLUIDO, SIN_PROMO } from '../../src/lib/promosIva'
import { detectarReduflacion } from '../../src/lib/reduflacion'
import type { Scan } from '../../src/types/repositorio'

/** Un lado de la demo: lo que dice la etiqueta y lo que cuesta por unidad (calculado, nunca escrito a mano). */
export interface LadoDemo {
  letra: string
  nombre: string
  precio: number
  detalle: string
  porUnidad: number
  gana: boolean
  sello: string
}

export interface CasoDemo {
  id: 'formato' | 'menos' | 'promo'
  boton: string
  unidad: string
  lados: [LadoDemo, LadoDemo]
  /** Veredicto destacado y su motivo en una frase. */
  titular: string
  motivo: string
  tono: 'rinde' | 'oferta'
}

/** Caso 1: el «formato ahorro» cuesta más por lavada. Datos ficticios de offlineComparisons. */
function casoFormato(): CasoDemo | null {
  const c = offlineComparisons[0]
  if (!c) return null
  const r = calculateRealCost(c.productA, c.productB)
  if (!r.ok) return null
  const ganaA = r.winner === 'A'
  return {
    id: 'formato', boton: 'Formato ahorro', unidad: 'lavada', tono: 'rinde',
    titular: `Conviene ${r.winner === 'B' ? 'B' : 'A'}`,
    motivo: `Con ${ganaA ? 'A' : 'B'} pagas ${Math.round(r.savingsPercent)} % menos por lavada, aunque el «formato ahorro» parezca la mejor compra.`,
    lados: [
      { letra: 'A', nombre: 'Detergente 1 kg', precio: c.productA.price, detalle: '20 lavadas', porUnidad: r.a.unitCost, gana: ganaA, sello: ganaA ? 'Rinde más' : 'Sale más caro' },
      { letra: 'B', nombre: 'Formato ahorro 2 kg', precio: c.productB.price, detalle: '35 lavadas', porUnidad: r.b.unitCost, gana: !ganaA, sello: ganaA ? 'Sale más caro' : 'Rinde más' },
    ],
  }
}

/** Caso 2: mismo precio, menos galletas. Historial ficticio de una compra anterior. */
const ANTES = { product_name: 'Galletas Demo', price: 2.1, quantity: 450, unit: 'g' } as const
const AHORA = { product_name: 'Galletas Demo', price: 2.1, quantity: 400, unit: 'g' } as const
// Como lo guarda la app hoy: la compra y el contenido de un envase (sin él, no se sabe si trae menos).
const HISTORIAL: Scan[] = [{
  id: 'demo-1', created_at: '2026-01-15T12:00:00Z', product_a: { ...ANTES, package_quantity: ANTES.quantity },
  product_b: { ...ANTES, product_name: 'Galletas Otra Demo', package_quantity: ANTES.quantity },
  unit: 'g', winner: 'A', savings_percent: 0, source: 'manual',
}]

function casoMenos(): CasoDemo | null {
  const red = detectarReduflacion(AHORA, HISTORIAL, [])
  const r = calculateRealCost(ANTES, AHORA)
  if (!red || !r.ok) return null
  const masCaro = Math.round(((r.b.unitCost - r.a.unitCost) / r.a.unitCost) * 100)
  return {
    id: 'menos', boton: 'Trae menos que antes', unidad: 'cada 100 g', tono: 'oferta',
    titular: 'Trae menos que antes',
    motivo: `Mismo precio, ${Math.round(red.porcentajePerdido)} % menos galletas: pagas ${masCaro} % más por gramo.`,
    lados: [
      { letra: 'Tu compra anterior', nombre: 'Galletas Demo', precio: ANTES.price, detalle: `${ANTES.quantity} g`, porUnidad: r.a.unitCost * 100, gana: true, sello: 'Antes' },
      { letra: 'Hoy en la percha', nombre: 'Galletas Demo', precio: AHORA.price, detalle: `${AHORA.quantity} g`, porUnidad: r.b.unitCost * 100, gana: false, sello: 'Trae menos' },
    ],
  }
}

/** Caso 3: el 3x2 se anuncia sin IVA y pierde contra el precio normal. Champús ficticios de 400 ml. */
function casoPromo(): CasoDemo | null {
  const champu = (price: number) => ({ product_name: 'Champú Demo', price, quantity: 400, unidad: 'ml' as const })
  const r = evaluarDuelo({
    productoA: champu(4.5), productoB: champu(3.3),
    promo: { A: { tipo: '3x2' }, B: SIN_PROMO },
    iva: { A: { tasa: 15, incluido: false }, B: IVA_INCLUIDO },
    historial: { scans: [], alertas: [] },
  })
  if (!r.ok) return null
  const ganaB = r.ganador === 'B'
  return {
    id: 'promo', boton: 'Promo 3x2 + IVA', unidad: '100 ml', tono: 'rinde',
    titular: `Conviene ${ganaB ? 'B' : 'A'}`,
    motivo: `Con el 3x2 y el IVA, cada champú de A sale a ${dinero(r.a.total / r.a.paquetes)}. El de B cuesta ${dinero(r.b.total)} y llevas solo uno.`,
    lados: [
      { letra: 'A', nombre: 'Champú 3x2', precio: 4.5, detalle: '400 ml, más IVA 15 %', porUnidad: r.a.costoUnitario * 100, gana: !ganaB, sello: ganaB ? 'Sale más caro' : 'Rinde más' },
      { letra: 'B', nombre: 'Champú sin promo', precio: 3.3, detalle: '400 ml, precio final', porUnidad: r.b.costoUnitario * 100, gana: ganaB, sello: ganaB ? 'Rinde más' : 'Sale más caro' },
    ],
  }
}

export const CASOS_DEMO: CasoDemo[] = [casoFormato(), casoMenos(), casoPromo()].filter((c): c is CasoDemo => c !== null)
