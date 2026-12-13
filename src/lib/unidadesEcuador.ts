import type { Unit } from '../schemas/rinde.schemas'

/** Unidades que se ven en perchas y mercados de Ecuador. */
export const UNIDADES_LOCALES = ['g', 'kg', 'lb', 'oz', 'arroba', 'quintal', 'ml', 'l', 'galon', 'unidades', 'usos'] as const
export type UnidadLocal = (typeof UNIDADES_LOCALES)[number]

/** Cuántas unidades base (g, ml, unidades o usos) tiene una unidad local. */
const CONVERSION: Record<UnidadLocal, { base: Unit; factor: number }> = {
  g: { base: 'g', factor: 1 },
  kg: { base: 'g', factor: 1000 },
  lb: { base: 'g', factor: 453.59237 },
  oz: { base: 'g', factor: 28.3495 },
  arroba: { base: 'g', factor: 11339.809 },
  quintal: { base: 'g', factor: 45359.237 },
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
  galon: { base: 'ml', factor: 3785.41 },
  unidades: { base: 'unidades', factor: 1 },
  usos: { base: 'usos', factor: 1 },
}

export const ETIQUETA_UNIDAD_LOCAL: Record<UnidadLocal, string> = {
  g: 'g', kg: 'kg', lb: 'lb', oz: 'oz', arroba: 'arroba', quintal: 'quintal',
  ml: 'ml', l: 'L', galon: 'galón', unidades: 'unidades', usos: 'usos',
}

export function esUnidadLocal(valor: string): valor is UnidadLocal {
  return (UNIDADES_LOCALES as readonly string[]).includes(valor)
}

/** Unidad de comparación (la del contrato de datos) a la que se lleva una unidad local. */
export function unidadBase(unidad: UnidadLocal): Unit {
  return CONVERSION[unidad].base
}

/** Dos unidades locales se pueden comparar si comparten la misma base (p. ej. lb y kg). */
export function sonComparables(a: UnidadLocal, b: UnidadLocal): boolean {
  return unidadBase(a) === unidadBase(b)
}

/**
 * Entrada: cantidad y unidad local · Proceso: multiplica por el factor de la unidad
 * Salida: cantidad en la unidad base (g, ml, unidades o usos), o null si la cantidad no es válida
 */
export function aUnidadBase(cantidad: number, unidad: UnidadLocal): { cantidad: number; unit: Unit } | null {
  if (!(Number.isFinite(cantidad) && cantidad > 0)) return null
  const { base, factor } = CONVERSION[unidad]
  return { cantidad: cantidad * factor, unit: base }
}
