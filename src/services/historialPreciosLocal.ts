import { agregarPrecio, buscarHistorial, clasificarPrecio, type EvaluacionPrecio, type PrecioVisto } from '../lib/historialPrecios'
import { historialProductoSchema, type HistorialProducto } from '../schemas/historialPrecios.schemas'
import type { Unit } from '../schemas/rinde.schemas'
import type { NewScan } from '../types/repositorio'

/** Precios vistos por esta persona, solo en este dispositivo. */
export const CLAVE_HISTORIAL_PRECIOS = 'rinde:precios_historia:v1'

/** Entrada: localStorage · Salida: productos válidos (los manipulados se descartan uno a uno con Zod). */
export function leerHistorialPrecios(): HistorialProducto[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const crudo: unknown = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL_PRECIOS) ?? '[]')
    if (!Array.isArray(crudo)) return []
    return crudo.flatMap((e: unknown) => {
      const r = historialProductoSchema.safeParse(e)
      return r.success ? [r.data] : []
    })
  } catch {
    return []
  }
}

/** Entrada: uno o varios precios vistos · Proceso: los añade y valida lo que se guarda. Si no hay espacio, no interrumpe. */
export function registrarPrecios(vistos: readonly PrecioVisto[], ahora = new Date()): void {
  if (typeof localStorage === 'undefined') return
  const nuevo = vistos.reduce<HistorialProducto[]>((h, v) => agregarPrecio(h, v, ahora), leerHistorialPrecios())
    .filter((h) => historialProductoSchema.safeParse(h).success)
  try {
    localStorage.setItem(CLAVE_HISTORIAL_PRECIOS, JSON.stringify(nuevo))
  } catch { /* almacenamiento lleno: la memoria de precios es opcional */ }
}

/** Los dos productos de un duelo guardado. */
export function registrarPreciosDeDuelo(scan: NewScan, ahora = new Date()): void {
  registrarPrecios([scan.product_a, scan.product_b].map((p) => ({
    nombre: p.product_name, unidad: p.unit, precio: p.price, cantidad: p.quantity,
  })), ahora)
}

/** Entrada: nombre y unidad · Salida: su historial en este dispositivo, o null. */
export const historialDe = (nombre: string, unidad: Unit): HistorialProducto | null => buscarHistorial(leerHistorialPrecios(), nombre, unidad)

/**
 * Entrada: el precio que se ve hoy en percha · Salida: cómo está frente a los anteriores, o null si no hay.
 * Llamar ANTES de guardar: al guardar, el precio de hoy pasa a formar parte del historial.
 */
export function evaluarPrecioHoy(visto: Pick<PrecioVisto, 'nombre' | 'unidad' | 'precio' | 'cantidad'>): EvaluacionPrecio | null {
  if (!(visto.cantidad > 0)) return null
  return clasificarPrecio(visto.precio / visto.cantidad, historialDe(visto.nombre, visto.unidad)?.puntos ?? [])
}
