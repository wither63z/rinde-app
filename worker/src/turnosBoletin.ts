import type { ItemRss } from './boletinRss.ts'

export const TURNO_S = 2 * 60 * 60

/** Titulares recientes y distintos · fija la novedad y rota el resto · respeta la variedad de medios. */
export function porTurno(items: ItemRss[], ahora: Date, max: number, porMedio: number): ItemRss[] {
  const [primera, ...resto] = items
  if (!primera) return []
  const turno = Math.floor(ahora.getTime() / (1000 * TURNO_S))
  const frecuencias = new Map<string, number>()
  for (const i of items) frecuencias.set(i.medio, (frecuencias.get(i.medio) ?? 0) + 1)
  const inicio = items.length > max || [...frecuencias.values()].some(n => n > porMedio)
    ? turno % Math.max(1, resto.length) : 0
  const elegidas = [primera]
  const enlaces = new Set([primera.enlace])
  const cantidades = new Map([[primera.medio, 1]])
  for (const nota of [...resto.slice(inicio), ...resto.slice(0, inicio)]) {
    if (elegidas.length >= max) break
    const n = cantidades.get(nota.medio) ?? 0
    if (n >= porMedio || enlaces.has(nota.enlace)) continue
    cantidades.set(nota.medio, n + 1)
    enlaces.add(nota.enlace)
    elegidas.push(nota)
  }
  return elegidas
}
