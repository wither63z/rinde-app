import { leerCantidadSegunUnidad } from './decimal'
import type { UnidadLocal } from './unidadesEcuador'

export type OpcionesCantidad = { decimal: number; entero: number }

// Solo el texto escrito puede ser ambiguo. Un número del historial, atajo o elección ya está resuelto.
export function opcionesCantidad(entrada: unknown, unidad: UnidadLocal): OpcionesCantidad | null {
  if ((unidad !== 'g' && unidad !== 'ml') || typeof entrada !== 'string') return null
  const texto = entrada.trim()
  if (!/^[1-9]\d{0,2}[.,]\d{3}$/.test(texto)) return null
  return { decimal: Number(texto.replace(',', '.')), entero: Number(texto.replace(/[.,]/, '')) }
}

/** El cálculo y el guardado solo reciben cantidades resueltas, sin reinterpretar los decimales legítimos. */
export function leerCantidadEtiqueta(entrada: unknown, unidad: UnidadLocal): number {
  return opcionesCantidad(entrada, unidad) ? NaN : leerCantidadSegunUnidad(entrada, unidad)
}
