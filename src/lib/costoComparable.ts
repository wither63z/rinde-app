import type { Unit } from '../schemas/rinde.schemas'
import { UNIDAD_SINGULAR } from './etiquetas'

export interface CostoComparable {
  valor: number
  /** Cantidad de referencia legible: «100 g», «100 ml», «unidad», «uso». */
  por: string
}

/**
 * Entrada: costo por unidad base que ya calculó calculateRealCost · Proceso: g y ml se muestran
 * por 100 (fracciones de centavo son ilegibles en la percha) · Salida: valor y referencia.
 * Solo formato: no cambia qué producto gana ni el porcentaje de ahorro.
 */
export function costoComparable(unitCost: number, unit: Unit): CostoComparable {
  if (unit === 'g' || unit === 'ml') return { valor: unitCost * 100, por: `100 ${unit}` }
  return { valor: unitCost, por: UNIDAD_SINGULAR[unit] }
}
