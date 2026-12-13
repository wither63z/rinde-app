/** Tarifas de IVA vigentes en Ecuador para productos de percha. */
export const TASAS_IVA = [0, 15] as const
export type TasaIva = (typeof TASAS_IVA)[number]

export interface ConfigIva {
  tasa: TasaIva
  /** El precio del cartel ya incluye el IVA: no se suma otra vez. */
  incluido: boolean
}

export const TIPOS_PROMO = ['ninguna', '2x1', '3x2', 'segunda_50', 'lleva_n_por_x'] as const
export type TipoPromo = (typeof TIPOS_PROMO)[number]

export type Promo =
  | { tipo: Exclude<TipoPromo, 'lleva_n_por_x'> }
  /** «Lleva N por $X»: N paquetes por un precio total X (precio de cartel). */
  | { tipo: 'lleva_n_por_x'; n: number; precioTotal: number }

export const SIN_PROMO: Promo = { tipo: 'ninguna' }
export const IVA_INCLUIDO: ConfigIva = { tasa: 15, incluido: true }

export interface PrecioEfectivo {
  ok: true
  /** Paquetes que te llevas en una compra con la promoción. */
  paquetes: number
  /** Lo que pagas en total por esa compra, con IVA. */
  total: number
  /** Precio efectivo de cada paquete. */
  porPaquete: number
}

export interface PromoInvalida {
  ok: false
  mensaje: string
}

/**
 * Entrada: precio de cartel y configuración de IVA · Proceso: suma la tarifa solo si no está incluida
 * Salida: precio con IVA
 */
export function precioConIva(precio: number, iva: ConfigIva): number {
  return iva.incluido || iva.tasa === 0 ? precio : precio * (1 + iva.tasa / 100)
}

/** Paquetes que se llevan y paquetes que se pagan, según la promoción (sin «lleva N por $X»). */
const REGLAS: Record<Exclude<TipoPromo, 'lleva_n_por_x'>, { llevas: number; pagas: number }> = {
  ninguna: { llevas: 1, pagas: 1 },
  '2x1': { llevas: 2, pagas: 1 },
  '3x2': { llevas: 3, pagas: 2 },
  segunda_50: { llevas: 2, pagas: 1.5 },
}

/**
 * Entrada: precio de cartel de un paquete, promoción e IVA
 * Proceso: aplica la promoción sobre el precio de cartel y luego el IVA (una sola vez)
 * Salida: paquetes de la compra, total pagado y precio efectivo por paquete
 */
export function precioEfectivo(precioCartel: number, promo: Promo, iva: ConfigIva): PrecioEfectivo | PromoInvalida {
  if (promo.tipo === 'lleva_n_por_x') {
    if (!(Number.isInteger(promo.n) && promo.n >= 1)) return { ok: false, mensaje: 'La promoción necesita cuántos paquetes llevas (N entero, 1 o más)' }
    if (!(Number.isFinite(promo.precioTotal) && promo.precioTotal > 0)) return { ok: false, mensaje: 'La promoción necesita el precio total ($X mayor que 0)' }
    const total = precioConIva(promo.precioTotal, iva)
    return { ok: true, paquetes: promo.n, total, porPaquete: total / promo.n }
  }
  if (!(Number.isFinite(precioCartel) && precioCartel > 0)) return { ok: false, mensaje: 'El precio debe ser mayor que 0' }
  const { llevas, pagas } = REGLAS[promo.tipo]
  const total = precioConIva(precioCartel * pagas, iva)
  return { ok: true, paquetes: llevas, total, porPaquete: total / llevas }
}
