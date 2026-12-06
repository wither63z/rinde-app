import type { ComparisonError, ComparisonResult } from '../../lib/calculateRealCost'
import type { ProductInput } from '../../schemas/rinde.schemas'

export type Slot = 'A' | 'B'
export type PorSlot<T> = { A: T | null; B: T | null }

/**
 * Entrada: qué espacios tenían foto y los productos devueltos (en orden de envío)
 * Proceso: una sola foto → su producto va a ese espacio; si la foto trae dos productos, A y B en orden
 * Salida: productos por espacio (null = no se leyó nada para ese espacio)
 */
export function asignarSlots<T>(fotos: { A: boolean; B: boolean }, productos: readonly T[]): PorSlot<T> {
  const [p0 = null, p1 = null] = productos
  if (fotos.A && fotos.B) return { A: p0, B: p1 }
  if (fotos.B) return p1 ? { A: p0, B: p1 } : { A: null, B: p0 }
  return { A: p0, B: p1 }
}

/** Productos por espacio como arreglo [A, B] para prellenar el ajuste manual sin mover datos. */
export function paraAjusteManual(s: PorSlot<Partial<ProductInput>>): Partial<ProductInput>[] {
  return [s.A ?? {}, s.B ?? {}]
}

const ETIQUETAS: Record<keyof ProductInput, string> = {
  product_name: 'nombre',
  price: 'precio',
  quantity: 'cantidad',
  unit: 'unidad',
}

export interface AvisoSlot {
  slot: Slot
  /** Datos que hay que revisar en ese producto (vacío = no se leyó nada). */
  faltan: string[]
  mensaje: string
  /** true si repetir la foto puede resolverlo (no aplica a un conflicto de unidades). */
  repetir: boolean
}

/**
 * Entrada: productos por espacio y la comparación (si la hubo)
 * Proceso: lista qué dato falta en cada producto y si las unidades no coinciden
 * Salida: avisos concretos «Producto B: falta precio», sin inventar datos
 */
export function revisarLectura(
  s: PorSlot<Partial<ProductInput>>,
  comparacion: ComparisonResult | ComparisonError | null = null,
): AvisoSlot[] {
  const avisos: AvisoSlot[] = []
  for (const slot of ['A', 'B'] as const) {
    const p = s[slot]
    if (!p || Object.keys(p).length === 0) {
      avisos.push({ slot, faltan: [], mensaje: `Producto ${slot}: no se pudo leer. Repite la foto o escribe sus datos.`, repetir: true })
      continue
    }
    const faltan = (Object.keys(ETIQUETAS) as (keyof ProductInput)[]).filter((k) => p[k] === undefined).map((k) => ETIQUETAS[k])
    if (faltan.length > 0) {
      avisos.push({ slot, faltan, mensaje: `Producto ${slot}: revisa ${faltan.join(', ')}.`, repetir: true })
    }
  }
  if (comparacion && !comparacion.ok && comparacion.reason === 'unidades_distintas') {
    avisos.push({
      slot: 'B',
      faltan: ['unidad'],
      mensaje: `Las unidades no coinciden (A en ${s.A?.unit ?? '?'}, B en ${s.B?.unit ?? '?'}). Corrige la unidad para comparar.`,
      repetir: false,
    })
  }
  return avisos
}
