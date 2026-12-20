import type { NotaBoletin } from '../schemas/boletin.schemas'

export const MAX_VISTOS = 50
export const NOTAS_POR_VEZ = 4

/** Clave estable de una nota: su enlace (los id r1…r8 cambian cada vez que el Worker regenera). */
export const claveNota = (n: NotaBoletin) => n.fuente?.url ?? n.titulo

/** Entrada: notas y claves ya vistas · Salida: primero las nuevas, luego las vistas, sin cambiar el orden dentro de cada grupo. */
export function ordenarPorNovedad(notas: readonly NotaBoletin[], vistos: readonly string[]): NotaBoletin[] {
  const v = new Set(vistos)
  return [...notas.filter((n) => !v.has(claveNota(n))), ...notas.filter((n) => v.has(claveNota(n)))]
}

/** Entrada: notas, desde qué posición y cuántas · Salida: ese tramo, volviendo al inicio al llegar al final. */
export function tramo<T>(lista: readonly T[], inicio: number, cuantas = NOTAS_POR_VEZ): T[] {
  if (lista.length <= cuantas) return [...lista]
  return Array.from({ length: cuantas }, (_, i) => lista[(inicio + i) % lista.length]!)
}

/** Suma las claves recién mostradas al frente y recorta a las 50 más recientes. */
export function registrarVistos(vistos: readonly string[], nuevas: readonly string[]): string[] {
  return [...new Set([...nuevas, ...vistos])].slice(0, MAX_VISTOS)
}
