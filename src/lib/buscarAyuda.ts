import type { Ayuda } from '../data/ayudaRinde'
import { palabraParecida } from './busquedaAproximada'
import { normalizeText, palabrasDe } from './textoNormal'

/**
 * Entrada: texto buscado y preguntas frecuentes
 * Proceso: puntúa coincidencias en palabras clave (2) y en la pregunta (1), sin tildes.
 *          Solo el término que no aparece en ninguna pregunta se busca con errores de tecleo
 * Salida: preguntas ordenadas por relevancia (todas, si la búsqueda está vacía)
 */
export function buscarAyuda(texto: string, ayudas: readonly Ayuda[]): Ayuda[] {
  const terminos = palabrasDe(texto).filter((t) => t.length > 1)
  if (!terminos.length) return [...ayudas]
  const fichas = ayudas.map((a) => ({ a, claves: a.palabras.map(normalizeText).join(' '), pregunta: normalizeText(a.pregunta) }))
  const mal = new Set(terminos.filter((t) => !fichas.some((f) => f.claves.includes(t) || f.pregunta.includes(t))))
  const esta = (en: string, t: string) => (mal.has(t) ? palabrasDe(en).some((p) => palabraParecida(p, t)) : en.includes(t))
  return fichas
    .map(({ a, claves, pregunta }) => ({
      a, puntos: terminos.reduce((s, t) => s + (esta(claves, t) ? 2 : 0) + (esta(pregunta, t) ? 1 : 0), 0),
    }))
    .filter((x) => x.puntos > 0)
    .sort((x, y) => y.puntos - x.puntos)
    .map((x) => x.a)
}
