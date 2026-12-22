import { normalizeText, palabrasDe } from './textoNormal'

/** Errores que se perdonan según el largo de la palabra: 1 desde 4 letras y 2 desde 7. */
export function erroresPermitidos(largo: number): number {
  return largo >= 7 ? 2 : largo >= 4 ? 1 : 0
}

/**
 * Entrada: dos palabras y el máximo de errores que interesa
 * Proceso: Levenshtein por filas (letra cambiada, de más o de menos); se detiene en cuanto supera el máximo
 * Salida: la distancia, o maximo + 1 si es mayor
 */
export function distanciaAcotada(a: string, b: string, maximo: number): number {
  const excede = maximo + 1
  if (Math.abs(a.length - b.length) > maximo) return excede
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const fila = [i]
    let menor = i
    for (let j = 1; j <= b.length; j++) {
      const cambio = (anterior[j - 1] ?? excede) + (a[i - 1] === b[j - 1] ? 0 : 1)
      const valor = Math.min(cambio, (anterior[j] ?? excede) + 1, (fila[j - 1] ?? excede) + 1)
      fila.push(valor)
      menor = Math.min(menor, valor)
    }
    if (menor > maximo) return excede
    anterior = fila
  }
  return Math.min(anterior[b.length] ?? excede, excede)
}

/**
 * Entrada: palabra del texto y palabra buscada, ya normalizadas
 * Proceso: comienzo igual, o pocos errores. Con números debe ser exacto: «500» no es «600»
 * Salida: true si se consideran la misma palabra
 */
export function palabraParecida(palabra: string, buscada: string): boolean {
  if (palabra.startsWith(buscada)) return true
  if (/\d/.test(palabra) || /\d/.test(buscada)) return false
  // Cuenta la más corta: así «mesa» no se vuelve «pesado» por tener más letras el texto.
  const maximo = erroresPermitidos(Math.min(palabra.length, buscada.length))
  return maximo > 0 && distanciaAcotada(palabra, buscada, maximo) <= maximo
}

/**
 * Entrada: texto donde buscar y consulta libre
 * Proceso: primero el fragmento exacto; si no está, cada palabra de la consulta debe parecerse a alguna del texto
 * Salida: true si coincide (una consulta vacía coincide con todo)
 */
export function coincideAproximado(texto: string, consulta: string): boolean {
  const q = normalizeText(consulta)
  if (q === '' || normalizeText(texto).includes(q)) return true
  const buscadas = palabrasDe(q)
  if (buscadas.length === 0) return false
  const palabras = palabrasDe(texto)
  return buscadas.every((b) => palabras.some((p) => palabraParecida(p, b)))
}
