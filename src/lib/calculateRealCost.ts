/**
 * Compatibilidad: el motor único vive en evaluarDuelo.ts. Este archivo solo reexporta
 * para que los imports y tests existentes sigan funcionando.
 */
export { calculateRealCost, unitCost } from './evaluarDuelo'
export type { ComparisonError, ComparisonResult, CostBreakdown, Winner } from './motor.types'
export { UNIT_LABEL, verdictText } from './veredicto'
