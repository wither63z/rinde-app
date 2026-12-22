import { ajustesDesde, evaluarConAjustes, type AjustesProducto } from '../lib/ajustesProducto'
import { TASAS_IVA, TIPOS_PROMO, type ConfigIva, type Promo } from '../lib/promosIva'
import { esUnidadLocal } from '../lib/unidadesEcuador'
import { CLAVE_BORRADOR, guardarBorrador } from '../services/borradorManual'

export const descuentos = [0, 5, 10, 15, 20] as const
export type Ajuste = AjustesProducto & { descuento?: typeof descuentos[number] }
export type Par = Record<'A' | 'B', Ajuste>

// El precio del cartel queda intacto. En promociones de precio fijo se descuenta el paquete.
export function conDescuento<T extends { price?: number }>(producto: T, ajuste: Ajuste) {
  const { descuento, promo } = ajuste
  if (!descuento) return { producto, ajuste }
  const aplicar = (precio: number) => Math.round((precio + Number.EPSILON) * (100 - descuento)) / 100
  if (promo.tipo === 'lleva_n_por_x') {
    return { producto, ajuste: { ...ajuste, promo: { ...promo, precioTotal: aplicar(promo.precioTotal) } } }
  }
  return { producto: { ...producto, price: aplicar(producto.price ?? Number.NaN) }, ajuste }
}

type Entrada = Parameters<typeof evaluarConAjustes>
export function evaluarAfiliacion(datos: Entrada[0], par: Par, historial?: Entrada[2], marcas?: Entrada[3]) {
  const a = conDescuento(datos.A, par.A)
  const b = conDescuento(datos.B, par.B)
  return evaluarConAjustes({ A: a.producto, B: b.producto }, { A: a.ajuste, B: b.ajuste }, historial, marcas)
}

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function ivaDelBorrador(valor: unknown, base: ConfigIva): ConfigIva {
  if (!esRegistro(valor)) return base
  const tasa = TASAS_IVA.find(t => t === valor.tasa)
  return tasa !== undefined && typeof valor.incluido === 'boolean' ? { tasa, incluido: valor.incluido } : base
}

function cantidadDelPaquete(n: unknown) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 1 ? n : Number.NaN
}

function totalDelPaquete(total: unknown) {
  return typeof total === 'number' && Number.isFinite(total) && total > 0 ? total : Number.NaN
}

function promoDelBorrador(valor: unknown, base: Promo): Promo {
  if (!esRegistro(valor)) return base
  const tipo = TIPOS_PROMO.find(t => t === valor.tipo)
  if (tipo === undefined) return base
  if (tipo !== 'lleva_n_por_x') return { tipo }
  // Mantén seleccionada una oferta incompleta, pero el comparador no puede usarla.
  return { tipo, n: cantidadDelPaquete(valor.n), precioTotal: totalDelPaquete(valor.precioTotal) }
}

function extraDelBorrador({ unidad, descuento, promo, iva }: Ajuste) {
  const p = promoDelBorrador(promo, { tipo: 'ninguna' })
  const datos = p.tipo === 'lleva_n_por_x'
    ? { tipo: p.tipo, n: Number.isFinite(p.n) ? p.n : null, precioTotal: Number.isFinite(p.precioTotal) ? p.precioTotal : null }
    : p
  return { unidad, descuento: descuentos.find(d => d === descuento), iva: ivaDelBorrador(iva, ajustesDesde(undefined).iva), promo: datos }
}

/** Un solo guardado: el formulario y sus ajustes no pueden quedar desincronizados. */
export function guardarManual(valores: unknown, par: Par) {
  guardarBorrador(valores, { A: extraDelBorrador(par.A), B: extraDelBorrador(par.B) })
}

export function recuperar(lado: keyof Par, base: ReturnType<typeof ajustesDesde>): Ajuste {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) ?? '{}')
    if (!esRegistro(datos) || !esRegistro(datos[lado])) return base
    const valor = datos[lado]
    return {
      ...base,
      unidad: typeof valor.unidad === 'string' && esUnidadLocal(valor.unidad) ? valor.unidad : base.unidad,
      descuento: descuentos.find(d => valor.descuento === d),
      iva: ivaDelBorrador(valor.iva, base.iva),
      promo: promoDelBorrador(valor.promo, base.promo),
    }
  } catch { return base }
}
