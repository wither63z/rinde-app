import type { ProductInput, Unit } from '../schemas/rinde.schemas'
import type { PriceAlert, Scan } from '../types/repositorio'
import { normalizeText } from './normalizeText'

export interface Reduflacion {
  product_name: string
  unit: Unit
  cantidadAnterior: number
  cantidadActual: number
  /** Contenido perdido respecto de la cantidad anterior (0–100). */
  porcentajePerdido: number
  fuente: 'historial' | 'alerta'
}

interface Antecedente {
  nombre: string
  cantidad: number
  unit: Unit
  fuente: Reduflacion['fuente']
}

/**
 * Contenidos de un envase conocidos antes de este escaneo: duelos guardados y alertas con cantidad anterior.
 * De un duelo solo vale `package_quantity`: `quantity` es lo de toda la compra (un 3×2 de 200 g son 600 g).
 * Un duelo guardado antes de existir ese dato no se usa, porque su envase no se sabe.
 */
function antecedentes(scans: readonly Scan[], alertas: readonly PriceAlert[]): Antecedente[] {
  const lista: Antecedente[] = []
  for (const s of scans) {
    for (const p of [s.product_a, s.product_b]) {
      if (p.package_quantity === undefined) continue
      lista.push({ nombre: p.product_name, cantidad: p.package_quantity, unit: p.unit, fuente: 'historial' })
    }
  }
  for (const a of alertas) {
    if (a.previous_quantity !== undefined && a.unit !== undefined) {
      lista.push({ nombre: a.product_name, cantidad: a.previous_quantity, unit: a.unit, fuente: 'alerta' })
    }
  }
  return lista
}

/**
 * Entrada: producto recién escaneado, duelos guardados y alertas ya cargadas
 * Proceso: busca el mismo nombre (sin tildes ni mayúsculas) y la misma unidad con una cantidad mayor
 * Salida: la mayor pérdida de contenido encontrada, o null si no hay reduflación
 */
export function detectarReduflacion(
  producto: ProductInput,
  scans: readonly Scan[],
  alertas: readonly PriceAlert[],
): Reduflacion | null {
  const nombre = normalizeText(producto.product_name)
  if (nombre === '' || !(Number.isFinite(producto.quantity) && producto.quantity > 0)) return null

  let mejor: Antecedente | null = null
  for (const a of antecedentes(scans, alertas)) {
    if (a.unit !== producto.unit || normalizeText(a.nombre) !== nombre) continue
    if (!(Number.isFinite(a.cantidad) && a.cantidad > producto.quantity)) continue
    if (!mejor || a.cantidad > mejor.cantidad) mejor = a
  }
  if (!mejor) return null

  return {
    product_name: producto.product_name,
    unit: producto.unit,
    cantidadAnterior: mejor.cantidad,
    cantidadActual: producto.quantity,
    porcentajePerdido: ((mejor.cantidad - producto.quantity) / mejor.cantidad) * 100,
    fuente: mejor.fuente,
  }
}
