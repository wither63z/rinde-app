import type { Unit } from '../schemas/rinde.schemas'
import type { ComparisonResult } from './motor.types'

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
