import { coincideAproximado } from './busquedaAproximada'

export { normalizeText } from './textoNormal'

/** Entrada: texto donde buscar y consulta · Salida: true si coincide sin tildes, aunque la consulta traiga un error de tecleo. */
export function matchesSearch(haystack: string, query: string): boolean {
  return coincideAproximado(haystack, query)
}
