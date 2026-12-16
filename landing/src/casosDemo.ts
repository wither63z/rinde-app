import { offlineComparisons } from '../../src/data/offlineComparisons'
import { calculateRealCost } from '../../src/lib/calculateRealCost'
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
  id: 'formato' | 'menos'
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
const HISTORIAL: Scan[] = [{
  id: 'demo-1', created_at: '2026-01-15T12:00:00Z', product_a: ANTES, product_b: { ...ANTES, product_name: 'Galletas Otra Demo' },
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

export const CASOS_DEMO: CasoDemo[] = [casoFormato(), casoMenos()].filter((c): c is CasoDemo => c !== null)
