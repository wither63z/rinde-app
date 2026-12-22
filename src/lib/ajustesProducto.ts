import type { Unit } from '../schemas/rinde.schemas'
import { evaluarDuelo, type DueloEvaluado, type DueloInvalido, type EntradaDuelo, type ProductoDuelo } from './evaluarDuelo'
import { IVA_INCLUIDO, SIN_PROMO, type ConfigIva, type Promo, type TipoPromo } from './promosIva'
import { esUnidadLocal, type UnidadLocal } from './unidadesEcuador'

/** Lo que el usuario ajusta de cada producto: unidad del cartel, IVA, promoción y descuento de afiliado. */
export interface AjustesProducto {
  unidad: UnidadLocal
  iva: ConfigIva
  promo: Promo
  /** De 0 a 90 % sobre el precio de cartel, antes del IVA. Si falta, no hay descuento. */
  descuentoPercent?: number
}

export const AJUSTES_INICIALES: AjustesProducto = { unidad: 'g', iva: IVA_INCLUIDO, promo: SIN_PROMO }

/** Ajustes por defecto para un producto que llega en unidad base (lectura o duelo guardado). */
export function ajustesDesde(unit: Unit | undefined, iva: ConfigIva = IVA_INCLUIDO): AjustesProducto {
  return { ...AJUSTES_INICIALES, iva, unidad: unit && esUnidadLocal(unit) ? unit : 'g' }
}

/** ¿El usuario cambió algo respecto de los valores por defecto? */
export function hayAjustes(a: AjustesProducto, unidadOriginal: Unit, base: ConfigIva = IVA_INCLUIDO): boolean {
  return a.unidad !== unidadOriginal || a.promo.tipo !== 'ninguna' || (a.descuentoPercent ?? 0) !== 0
    || a.iva.tasa !== base.tasa || a.iva.incluido !== base.incluido
}

/** Cambia el tipo de promoción conservando N y $X si ya estaban escritos. */
export function conTipoPromo(actual: Promo, tipo: TipoPromo): Promo {
  if (tipo !== 'lleva_n_por_x') return { tipo }
  return actual.tipo === 'lleva_n_por_x' ? actual : { tipo, n: 2, precioTotal: Number.NaN }
}

/** Datos de un producto + sus ajustes → entrada de evaluarDuelo. */
export function aProductoDuelo(
  p: { product_name?: string; price?: number; quantity?: number },
  ajustes: AjustesProducto,
  marcado = false,
): ProductoDuelo {
  return {
    product_name: p.product_name ?? '',
    price: p.price ?? Number.NaN,
    quantity: p.quantity ?? Number.NaN,
    unidad: ajustes.unidad,
    descuentoPercent: ajustes.descuentoPercent,
    marcado,
  }
}

type Datos = { product_name?: string; price?: number; quantity?: number }

/**
 * Entrada: datos de A y B, sus ajustes, historial y marcas de la lectura
 * Proceso: arma la entrada plana de evaluarDuelo
 * Salida: duelo evaluado o motivo por el que no se puede comparar
 */
export function evaluarConAjustes(
  datos: { A: Datos; B: Datos },
  ajustes: { A: AjustesProducto; B: AjustesProducto },
  historial: EntradaDuelo['historial'] = { scans: [], alertas: [] },
  marcas: { A: boolean; B: boolean } = { A: false, B: false },
): DueloEvaluado | DueloInvalido {
  return evaluarDuelo({
    productoA: aProductoDuelo(datos.A, ajustes.A, marcas.A),
    productoB: aProductoDuelo(datos.B, ajustes.B, marcas.B),
    promo: { A: ajustes.A.promo, B: ajustes.B.promo },
    iva: { A: ajustes.A.iva, B: ajustes.B.iva },
    historial,
  })
}
