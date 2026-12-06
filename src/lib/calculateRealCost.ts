import type { ProductInput, Unit } from '../schemas/rinde.schemas'

/**
 * Regla de oro: la IA solo extrae datos; la aritmética se hace aquí, en TypeScript puro.
 */

export type Winner = 'A' | 'B' | 'empate'

export interface CostBreakdown {
  product_name: string
  unit: Unit
  /** Precio dividido por cantidad (ej. $/g, $/lavada). */
  unitCost: number
}

export interface ComparisonResult {
  ok: true
  unit: Unit
  a: CostBreakdown
  b: CostBreakdown
  winner: Winner
  /** Cuánto más barato es el ganador por unidad, relativo al perdedor (0–100). */
  savingsPercent: number
  /** Diferencia absoluta de costo por unidad. */
  savingsPerUnit: number
}

export interface ComparisonError {
  ok: false
  reason: 'unidades_distintas' | 'datos_invalidos'
  message: string
}

/** Diferencias relativas menores a esto se consideran empate (ruido de redondeo). */
const TIE_TOLERANCE = 1e-9

function isValidPositive(n: number): boolean {
  return Number.isFinite(n) && n > 0
}

export function unitCost(product: Pick<ProductInput, 'price' | 'quantity'>): number {
  return product.price / product.quantity
}

export function calculateRealCost(a: ProductInput, b: ProductInput): ComparisonResult | ComparisonError {
  if (![a.price, a.quantity, b.price, b.quantity].every(isValidPositive)) {
    return { ok: false, reason: 'datos_invalidos', message: 'Precio y cantidad deben ser números mayores que 0' }
  }
  if (a.unit !== b.unit) {
    return {
      ok: false,
      reason: 'unidades_distintas',
      message: `No se puede comparar ${a.unit} con ${b.unit}`,
    }
  }

  const costA = unitCost(a)
  const costB = unitCost(b)
  const cheaper = Math.min(costA, costB)
  const pricier = Math.max(costA, costB)
  const relativeDiff = (pricier - cheaper) / pricier

  const winner: Winner = relativeDiff <= TIE_TOLERANCE ? 'empate' : costA < costB ? 'A' : 'B'

  return {
    ok: true,
    unit: a.unit,
    a: { product_name: a.product_name, unit: a.unit, unitCost: costA },
    b: { product_name: b.product_name, unit: b.unit, unitCost: costB },
    winner,
    savingsPercent: winner === 'empate' ? 0 : relativeDiff * 100,
    savingsPerUnit: winner === 'empate' ? 0 : pricier - cheaper,
  }
}

export const UNIT_LABEL: Record<Unit, string> = {
  g: 'gramo',
  ml: 'mililitro',
  unidades: 'unidad',
  usos: 'uso',
}

/** Texto corto del veredicto, ej. "Compra B: te ahorras 24% real por cada uso". */
export function verdictText(result: ComparisonResult): string {
  if (result.winner === 'empate') return 'Empate: ambos cuestan lo mismo por ' + UNIT_LABEL[result.unit]
  return `Compra ${result.winner}: te ahorras ${Math.round(result.savingsPercent)}% real por cada ${UNIT_LABEL[result.unit]}`
}
