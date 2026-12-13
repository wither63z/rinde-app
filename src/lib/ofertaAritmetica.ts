import type { ProductInput } from '../schemas/rinde.schemas'

/** Costo por unidad local (evita depender del motor y crear un ciclo de imports). */
const unitCost = (p: Pick<ProductInput, 'price' | 'quantity'>) => p.price / p.quantity

export interface OfertaEnganosa {
  slot: 'A' | 'B'
  /** Por qué se revisó este producto: lo marcó la lectura o es el envase más grande. */
  motivo: 'marcado' | 'mayor_tamano'
  /** Cuánto más caro es por unidad que el otro producto del duelo (0 = cuesta lo mismo). */
  sobrecostoPercent: number
}

type Marcas = { A: boolean; B: boolean }

function elegirSospechoso(a: ProductInput, b: ProductInput, marcas: Marcas): Pick<OfertaEnganosa, 'slot' | 'motivo'> | null {
  if (marcas.A !== marcas.B) return { slot: marcas.A ? 'A' : 'B', motivo: 'marcado' }
  if (a.quantity === b.quantity) return null
  return { slot: a.quantity > b.quantity ? 'A' : 'B', motivo: 'mayor_tamano' }
}

/**
 * Entrada: los dos productos del duelo y qué marcó la lectura como oferta
 * Proceso: toma el producto marcado (o el de mayor tamaño) y comprueba si su costo por unidad
 *          no mejora el del otro producto (misma unidad, números válidos)
 * Salida: la oferta engañosa comprobada con aritmética, o null si sí conviene o no se puede comparar
 */
export function verificarOferta(a: ProductInput, b: ProductInput, marcas: Marcas = { A: false, B: false }): OfertaEnganosa | null {
  if (a.unit !== b.unit) return null
  if (![a.price, a.quantity, b.price, b.quantity].every((n) => Number.isFinite(n) && n > 0)) return null
  const sospechoso = elegirSospechoso(a, b, marcas)
  if (!sospechoso) return null

  const [propio, otro] = sospechoso.slot === 'A' ? [unitCost(a), unitCost(b)] : [unitCost(b), unitCost(a)]
  if (propio < otro) return null
  return { ...sospechoso, sobrecostoPercent: ((propio - otro) / otro) * 100 }
}
