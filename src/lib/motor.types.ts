import type { ProductInput, ProductoCompra, Unit } from '../schemas/rinde.schemas'
import type { PriceAlert, Scan, Winner } from '../types/repositorio'
import type { OfertaEnganosa } from './ofertaAritmetica'
import type { ConfigIva, Promo } from './promosIva'
import type { Reduflacion } from './reduflacion'
import type { UnidadLocal } from './unidadesEcuador'

/** Tipos del motor único (evaluarDuelo.ts). Solo tipos: sin lógica. */

export type { Winner }

export interface CostBreakdown {
  product_name: string
  unit: Unit
  /** Precio dividido por cantidad (ej. $/g, $/lavada). */
  unitCost: number
}

export interface ComparisonResult {
  ok: true
  unit: Unit
  a: CostBreakdown
  b: CostBreakdown
  winner: Winner
  /** Cuánto más barato es el ganador por unidad, relativo al perdedor (0–100). */
  savingsPercent: number
  /** Diferencia absoluta de costo por unidad. */
  savingsPerUnit: number
}

export interface ComparisonError {
  ok: false
  reason: 'unidades_distintas' | 'datos_invalidos'
  message: string
}

export interface ProductoDuelo {
  product_name: string
  /** Precio de cartel de un paquete. */
  price: number
  /** Contenido de un paquete en la unidad del cartel. */
  quantity: number
  unidad: UnidadLocal
  /** Descuento de afiliado o tarjeta del local, de 0 a 90 % sobre el precio de cartel. Si falta, no hay descuento. */
  descuentoPercent?: number
  /** La lectura marcó el producto como posible oferta engañosa. */
  marcado?: boolean
}

export interface Historial {
  scans: readonly Scan[]
  alertas: readonly PriceAlert[]
}

export interface EntradaDuelo {
  productoA: ProductoDuelo
  productoB: ProductoDuelo
  promo: { A: Promo; B: Promo }
  iva: { A: ConfigIva; B: ConfigIva }
  historial: Historial
}

export interface LadoEvaluado {
  product_name: string
  /** Una compra con la promoción: paquetes, contenido total en unidad base y lo que pagas con IVA. */
  paquetes: number
  cantidadBase: number
  total: number
  costoUnitario: number
  /** Listo para guardar o comparar (precio y cantidad de una compra, en unidad base). */
  compra: ProductoCompra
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

/** Un solo producto frente al último registro guardado con el mismo nombre y unidad. */
export interface FrenteAHistorial {
  ok: true
  actual: LadoEvaluado
  /** Lo guardado en el duelo más reciente con ese producto. */
  anterior: ProductoCompra
  fecha: string
  costoAnterior: number
  /** Positivo: ahora cuesta más por unidad; negativo: cuesta menos (en %). */
  cambioPercent: number
  reduflacion: Reduflacion | null
}
