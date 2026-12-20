/** Cantidad neta en las unidades base de Rinde (g, ml o unidades). */
export interface CantidadNeta { cantidad: number; unidad: 'g' | 'ml' | 'unidades' }

const FACTOR: Record<string, [number, CantidadNeta['unidad']]> = {
  g: [1, 'g'], gr: [1, 'g'], grs: [1, 'g'], gramos: [1, 'g'], kg: [1000, 'g'], kilo: [1000, 'g'], kilos: [1000, 'g'], mg: [0.001, 'g'],
  lb: [453.592, 'g'], oz: [28.3495, 'g'],
  ml: [1, 'ml'], cl: [10, 'ml'], dl: [100, 'ml'], l: [1000, 'ml'], lt: [1000, 'ml'], litro: [1000, 'ml'], litros: [1000, 'ml'],
  u: [1, 'unidades'], un: [1, 'unidades'], und: [1, 'unidades'], unidad: [1, 'unidades'], unidades: [1, 'unidades'],
}

const redondear = (n: number) => Math.round(n * 100) / 100

/**
 * Entrada: número (o texto numérico) y unidad tal como vienen · Proceso: convierte a g, ml o unidades
 * Salida: cantidad normalizada, o null si la unidad no es convertible o el número no es positivo.
 */
export function normalizarCantidad(valor: number | string | undefined, unidad: string | undefined): CantidadNeta | null {
  const n = typeof valor === 'string' ? Number(valor.replace(',', '.')) : valor
  const clave = (unidad ?? '').trim().toLowerCase().replace(/\.$/, '')
  const regla = FACTOR[clave]
  if (n === undefined || !Number.isFinite(n) || n <= 0 || !regla) return null
  const cantidad = redondear(n * regla[0])
  return cantidad > 0 ? { cantidad, unidad: regla[1] } : null
}

/**
 * Entrada: texto libre como «500 g», «1,5 L» o «2 x 250 ml» · Salida: cantidad normalizada o null.
 * Los paquetes «N x M unidad» se multiplican (6 x 330 ml = 1980 ml).
 */
export function leerCantidadTexto(texto: string | undefined): CantidadNeta | null {
  if (!texto) return null
  const limpio = texto.toLowerCase().replace(/,/g, '.')
  const pack = /(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*([a-z]+)/.exec(limpio)
  if (pack?.[1] && pack[2]) {
    const una = normalizarCantidad(Number(pack[2]), pack[3])
    return una ? { cantidad: redondear(una.cantidad * Number(pack[1])), unidad: una.unidad } : null
  }
  const simple = /(\d+(?:\.\d+)?)\s*([a-z]+)/.exec(limpio)
  return simple ? normalizarCantidad(simple[1], simple[2]) : null
}
