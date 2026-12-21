import { normalizeText } from '../lib/normalizeText'
import { registroCodigoSchema, type RegistroCodigo } from '../schemas/codigos.schemas'
import type { NewScan } from '../types/repositorio'
import { registrarPrecios } from './historialPreciosLocal'

export const CLAVE_CODIGOS = 'rinde:codigos:v1'
const MAX = 300

/** Entrada: localStorage · Salida: registros válidos (los manipulados se descartan con Zod). */
export function leerCodigos(): RegistroCodigo[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const crudo: unknown = JSON.parse(localStorage.getItem(CLAVE_CODIGOS) ?? '[]')
    return Array.isArray(crudo) ? crudo.flatMap((e) => { const r = registroCodigoSchema.safeParse(e); return r.success ? [r.data] : [] }) : []
  } catch {
    return []
  }
}

function escribir(lista: RegistroCodigo[]): void {
  try { localStorage.setItem(CLAVE_CODIGOS, JSON.stringify(lista.slice(0, MAX))) } catch { /* almacenamiento lleno: es opcional */ }
}

/** Guarda o actualiza el último precio de un código (al escanearlo con precio de percha) y lo suma al historial de precios. */
export function guardarCodigo(d: Omit<RegistroCodigo, 'nombreNormalizado' | 'fecha'>, ahora = new Date()): RegistroCodigo | null {
  const r = registroCodigoSchema.safeParse({ ...d, nombreNormalizado: normalizeText(d.nombre).trim(), fecha: ahora.toISOString() })
  if (!r.success || typeof localStorage === 'undefined') return null
  escribir([r.data, ...leerCodigos().filter((c) => c.codigo !== r.data.codigo)])
  registrarPrecios([{ nombre: r.data.nombre, unidad: r.data.unidad, precio: r.data.ultimoPrecio, cantidad: r.data.cantidad }], ahora)
  return r.data
}

/** Al guardar un duelo, refresca el precio de los códigos cuyo producto coincide por nombre y unidad. */
export function actualizarCodigosDesdeDuelo(scan: NewScan, ahora = new Date()): number {
  if (typeof localStorage === 'undefined') return 0
  let cambios = 0
  const lista = leerCodigos().map((c) => {
    const p = [scan.product_a, scan.product_b].find((x) => normalizeText(x.product_name).trim() === c.nombreNormalizado && x.unit === c.unidad)
    if (!p) return c
    cambios++
    return { ...c, ultimoPrecio: p.price, cantidad: p.quantity, fecha: ahora.toISOString() }
  })
  if (cambios) escribir(lista)
  return cambios
}
