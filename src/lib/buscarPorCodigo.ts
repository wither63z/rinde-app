import type { RegistroCodigo } from '../schemas/codigos.schemas'
import type { Unit } from '../schemas/rinde.schemas'
import type { Scan } from '../types/repositorio'
import { normalizeText } from './normalizeText'

/** Dígito verificador GS1 (EAN-8/13, UPC-A, GTIN-14): evita guardar códigos mal escritos. */
export function codigoValido(codigo: string): boolean {
  if (!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(codigo)) return false
  const d = [...codigo].map(Number)
  const control = d.pop() ?? -1
  const suma = d.reverse().reduce((s, n, i) => s + n * (i % 2 === 0 ? 3 : 1), 0)
  return (10 - (suma % 10)) % 10 === control
}

/** "hoy", "ayer", "hace 3 días", "hace 2 semanas", "hace 4 meses". */
export function haceCuanto(fechaIso: string, ahora: Date): string {
  const dias = Math.floor((ahora.getTime() - Date.parse(fechaIso)) / 86_400_000)
  if (!Number.isFinite(dias) || dias <= 0) return 'hoy'
  if (dias === 1) return 'ayer'
  if (dias < 14) return `hace ${dias} días`
  if (dias < 60) return `hace ${Math.floor(dias / 7)} semanas`
  return `hace ${Math.floor(dias / 30)} meses`
}

export interface PrecioAnterior {
  nombre: string
  precio: number
  cantidad: number
  unidad: Unit
  fecha: string
  fechaTexto: string
  costoUnitario: number
  origen: 'codigo' | 'duelo'
}

/** Un nombre no identifica el tamaño del envase. Ante dos precios distintos, no adivinar. */
export function productoDePresentacion(codigo: RegistroCodigo, scan: Pick<Scan, 'product_a' | 'product_b'>) {
  const [primero, segundo] = [scan.product_a, scan.product_b].filter(p =>
    normalizeText(p.product_name).trim() === codigo.nombreNormalizado &&
    p.unit === codigo.unidad && p.quantity === codigo.cantidad &&
    Number.isFinite(p.price) && p.price > 0)
  return primero && (!segundo || primero.price === segundo.price) ? primero : null
}

/**
 * Entrada: código, duelos guardados y caché rinde:codigos:v1
 * Proceso: busca el código; con su nombre normalizado mira si hay un duelo guardado más reciente con ese producto y presentación
 * Salida: el último precio conocido con su fecha en texto natural y costo por unidad, o null si nunca se registró
 */
export function buscarPorCodigo(codigo: string, scans: readonly Scan[], codigos: readonly RegistroCodigo[], ahora = new Date()): PrecioAnterior | null {
  const reg = codigos.find((c) => c.codigo === codigo)
  if (!reg) return null
  let mejor = { nombre: reg.nombre, precio: reg.ultimoPrecio, cantidad: reg.cantidad, unidad: reg.unidad, fecha: reg.fecha, origen: 'codigo' as 'codigo' | 'duelo' }
  for (const s of scans) {
    if (!(Date.parse(s.created_at) > Date.parse(mejor.fecha))) continue
    const p = productoDePresentacion(reg, s)
    if (p) mejor = { ...mejor, precio: p.price, fecha: s.created_at, origen: 'duelo' }
  }
  return { ...mejor, fechaTexto: haceCuanto(mejor.fecha, ahora), costoUnitario: mejor.precio / mejor.cantidad }
}

/** Entrada: precio anterior y lo que marca hoy la percha · Salida: cambio porcentual del costo por unidad. */
export function cambioFrenteAnterior(anterior: PrecioAnterior, precioHoy: number, cantidadHoy: number): number | null {
  if (!(precioHoy > 0) || !(cantidadHoy > 0)) return null
  return ((precioHoy / cantidadHoy - anterior.costoUnitario) / anterior.costoUnitario) * 100
}
