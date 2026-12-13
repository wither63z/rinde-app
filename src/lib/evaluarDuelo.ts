import type { ProductInput, Unit } from '../schemas/rinde.schemas'
import type { PriceAlert, Scan } from '../types/repositorio'
import { calculateRealCost, type ComparisonResult, type Winner } from './calculateRealCost'
import { verificarOferta, type OfertaEnganosa } from './ofertaAritmetica'
import { precioEfectivo, type ConfigIva, type Promo } from './promosIva'
import { detectarReduflacion, type Reduflacion } from './reduflacion'
import { aUnidadBase, type UnidadLocal } from './unidadesEcuador'

export interface ProductoDuelo {
  product_name: string
  /** Precio de cartel de un paquete. */
  price: number
  /** Contenido de un paquete en la unidad del cartel. */
  quantity: number
  unidad: UnidadLocal
  /** La lectura marcó el producto como posible oferta engañosa. */
  marcado?: boolean
}

export interface EntradaDuelo {
  productoA: ProductoDuelo
  productoB: ProductoDuelo
  promo: { A: Promo; B: Promo }
  iva: { A: ConfigIva; B: ConfigIva }
  historial: { scans: readonly Scan[]; alertas: readonly PriceAlert[] }
}

export interface LadoEvaluado {
  product_name: string
  /** Una compra con la promoción: paquetes, contenido total en unidad base y lo que pagas con IVA. */
  paquetes: number
  cantidadBase: number
  total: number
  costoUnitario: number
  /** Listo para guardar o comparar (precio y cantidad de una compra, en unidad base). */
  compra: ProductInput
}

export interface DueloEvaluado {
  ok: true
  unit: Unit
  a: LadoEvaluado
  b: LadoEvaluado
  ganador: Winner
  ahorroPercent: number
  ahorroPorUnidad: number
  /** Dinero que ahorras en 4 compras del ganador frente a la misma cantidad del otro. */
  proyeccion4Compras: number
  ofertaEnganosa: OfertaEnganosa | null
  reduflacion: Reduflacion | null
  comparacion: ComparisonResult
}

export interface DueloInvalido {
  ok: false
  motivo: 'datos_invalidos' | 'unidades_distintas' | 'promo_invalida'
  mensaje: string
}

type Paso<T> = { ok: true; valor: T } | DueloInvalido

/** Un lado: unidad base → promoción e IVA → costo por unidad base. */
function evaluarLado(p: ProductoDuelo, promo: Promo, iva: ConfigIva): Paso<LadoEvaluado> {
  const base = aUnidadBase(p.quantity, p.unidad)
  if (!base) return { ok: false, motivo: 'datos_invalidos', mensaje: `Revisa la cantidad de ${p.product_name || 'un producto'}` }
  const precio = precioEfectivo(p.price, promo, iva)
  if (!precio.ok) return { ok: false, motivo: 'promo_invalida', mensaje: precio.mensaje }
  const cantidadBase = base.cantidad * precio.paquetes
  const compra: ProductInput = { product_name: p.product_name, price: precio.total, quantity: cantidadBase, unit: base.unit }
  return {
    ok: true,
    valor: { product_name: p.product_name, paquetes: precio.paquetes, cantidadBase, total: precio.total, costoUnitario: precio.total / cantidadBase, compra },
  }
}

/** Reduflación del contenido de un paquete (sin promociones) contra lo ya guardado o reportado. */
function reduflacionDe(p: ProductoDuelo, historial: EntradaDuelo['historial']): Reduflacion | null {
  const base = aUnidadBase(p.quantity, p.unidad)
  if (!base) return null
  const producto: ProductInput = { product_name: p.product_name, price: p.price, quantity: base.cantidad, unit: base.unit }
  return detectarReduflacion(producto, historial.scans, historial.alertas)
}

/**
 * Entrada: dos productos con su unidad local, promociones, IVA e historial
 * Proceso: tubería plana: unidad base → promo e IVA → calculateRealCost → oferta y reduflación
 * Salida: objeto plano listo para pintar, o el motivo por el que no se puede comparar
 */
export function evaluarDuelo(entrada: EntradaDuelo): DueloEvaluado | DueloInvalido {
  const ladoA = evaluarLado(entrada.productoA, entrada.promo.A, entrada.iva.A)
  if (!ladoA.ok) return ladoA
  const ladoB = evaluarLado(entrada.productoB, entrada.promo.B, entrada.iva.B)
  if (!ladoB.ok) return ladoB

  const a = ladoA.valor
  const b = ladoB.valor
  const comparacion = calculateRealCost(a.compra, b.compra)
  if (!comparacion.ok) return { ok: false, motivo: comparacion.reason, mensaje: comparacion.message }

  const cantidadGanador = comparacion.winner === 'A' ? a.cantidadBase : comparacion.winner === 'B' ? b.cantidadBase : 0
  const marcas = { A: entrada.productoA.marcado ?? false, B: entrada.productoB.marcado ?? false }
  const reduflacion = reduflacionDe(entrada.productoA, entrada.historial) ?? reduflacionDe(entrada.productoB, entrada.historial)

  return {
    ok: true,
    unit: comparacion.unit,
    a,
    b,
    ganador: comparacion.winner,
    ahorroPercent: comparacion.savingsPercent,
    ahorroPorUnidad: comparacion.savingsPerUnit,
    proyeccion4Compras: comparacion.savingsPerUnit * cantidadGanador * 4,
    ofertaEnganosa: verificarOferta(a.compra, b.compra, marcas),
    reduflacion,
    comparacion,
  }
}
