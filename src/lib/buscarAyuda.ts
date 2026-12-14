import type { Ayuda } from '../data/ayudaRinde'
import { normalizeText } from './normalizeText'

/**
 * Entrada: texto buscado y preguntas frecuentes
 * Proceso: puntúa coincidencias en palabras clave (2) y en la pregunta (1), sin tildes
 * Salida: preguntas ordenadas por relevancia (todas, si la búsqueda está vacía)
 */
export function buscarAyuda(texto: string, ayudas: readonly Ayuda[]): Ayuda[] {
  const terminos = normalizeText(texto).split(/[^a-z0-9]+/).filter((t) => t.length > 1)
  if (!terminos.length) return [...ayudas]
  return ayudas
    .map((a) => {
      const claves = a.palabras.map(normalizeText).join(' ')
      const pregunta = normalizeText(a.pregunta)
      const puntos = terminos.reduce((s, t) => s + (claves.includes(t) ? 2 : 0) + (pregunta.includes(t) ? 1 : 0), 0)
      return { a, puntos }
    })
    .filter((x) => x.puntos > 0)
    .sort((x, y) => y.puntos - x.puntos)
    .map((x) => x.a)
}
