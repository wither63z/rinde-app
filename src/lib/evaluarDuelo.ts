import type { ProductInput, ProductoCompra } from '../schemas/rinde.schemas'
import type {
  ComparisonError, ComparisonResult, DueloEvaluado, DueloInvalido, EntradaDuelo, FrenteAHistorial,
  Historial, LadoEvaluado, ProductoDuelo, Winner,
} from './motor.types'
import { normalizeText } from './normalizeText'
import { verificarOferta } from './ofertaAritmetica'
import { precioEfectivo, type ConfigIva, type Promo } from './promosIva'
import { detectarReduflacion, type Reduflacion } from './reduflacion'
import { aUnidadBase } from './unidadesEcuador'

/** Motor único de Rinde. La IA solo extrae datos; toda la aritmética vive aquí. */
export type * from './motor.types'

/** Diferencias relativas menores a esto se consideran empate (ruido de redondeo). */
const TIE_TOLERANCE = 1e-9
const positivo = (n: number) => Number.isFinite(n) && n > 0

export function unitCost(product: Pick<ProductInput, 'price' | 'quantity'>): number {
  return product.price / product.quantity
}

/** Entrada: dos productos en la misma unidad base · Proceso: costo por unidad · Salida: ganador y ahorro. */
export function calculateRealCost(a: ProductInput, b: ProductInput): ComparisonResult | ComparisonError {
  if (![a.price, a.quantity, b.price, b.quantity].every(positivo)) {
    return { ok: false, reason: 'datos_invalidos', message: 'Precio y cantidad deben ser números mayores que 0' }
  }
  if (a.unit !== b.unit) return { ok: false, reason: 'unidades_distintas', message: `No se puede comparar ${a.unit} con ${b.unit}` }
  const costA = unitCost(a)
  const costB = unitCost(b)
  const cheaper = Math.min(costA, costB)
  const pricier = Math.max(costA, costB)
  const relativeDiff = (pricier - cheaper) / pricier
  const winner: Winner = relativeDiff <= TIE_TOLERANCE ? 'empate' : costA < costB ? 'A' : 'B'
  return {
    ok: true,
    unit: a.unit,
    a: { product_name: a.product_name, unit: a.unit, unitCost: costA },
    b: { product_name: b.product_name, unit: b.unit, unitCost: costB },
    winner,
    savingsPercent: winner === 'empate' ? 0 : relativeDiff * 100,
    savingsPerUnit: winner === 'empate' ? 0 : pricier - cheaper,
  }
}

type Paso<T> = { ok: true; valor: T } | DueloInvalido

/** Un lado: unidad base → promoción, descuento e IVA → costo por unidad base. */
function evaluarLado(p: ProductoDuelo, promo: Promo, iva: ConfigIva): Paso<LadoEvaluado> {
  const base = aUnidadBase(p.quantity, p.unidad)
  if (!base || !positivo(p.price)) return { ok: false, motivo: 'datos_invalidos', mensaje: `Revisa precio y cantidad de ${p.product_name || 'un producto'}` }
  const precio = precioEfectivo(p.price, promo, iva, p.descuentoPercent)
  if (!precio.ok) return { ok: false, motivo: 'promo_invalida', mensaje: precio.mensaje }
  const cantidadBase = base.cantidad * precio.paquetes
  const compra: ProductoCompra = {
    product_name: p.product_name, price: precio.total, quantity: cantidadBase, unit: base.unit, package_quantity: base.cantidad,
  }
  return {
    ok: true,
    valor: { product_name: p.product_name, paquetes: precio.paquetes, cantidadBase, total: precio.total, costoUnitario: precio.total / cantidadBase, compra },
  }
}

/** Reduflación del contenido de un paquete (sin promociones) contra lo ya guardado o reportado. */
function reduflacionDe(p: ProductoDuelo, historial: Historial): Reduflacion | null {
  const base = aUnidadBase(p.quantity, p.unidad)
  if (!base) return null
  return detectarReduflacion({ product_name: p.product_name, price: p.price, quantity: base.cantidad, unit: base.unit }, historial.scans, historial.alertas)
}

/**
 * Entrada: dos productos con su unidad local, promociones, IVA e historial
 * Proceso: tubería plana: unidad base → promo, descuento e IVA → calculateRealCost → oferta y reduflación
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
    reduflacion: reduflacionDe(entrada.productoA, entrada.historial) ?? reduflacionDe(entrada.productoB, entrada.historial),
    comparacion,
  }
}

/**
 * Entrada: un solo producto con promo e IVA, e historial
 * Proceso: busca el duelo guardado más reciente con el mismo nombre (normalizeText) y unidad
 * Salida: cambio de costo por unidad frente a ese registro, o null si no hay con qué comparar
 */
export function compararConHistorial(p: ProductoDuelo, promo: Promo, iva: ConfigIva, historial: Historial): FrenteAHistorial | null {
  const lado = evaluarLado(p, promo, iva)
  if (!lado.ok) return null
  const actual = lado.valor
  const nombre = normalizeText(p.product_name)
  const recientes = [...historial.scans].sort((x, y) => y.created_at.localeCompare(x.created_at))
  for (const s of recientes) {
    const anterior = [s.product_a, s.product_b].find((q) => q.unit === actual.compra.unit && normalizeText(q.product_name) === nombre)
    if (!anterior || !positivo(anterior.price) || !positivo(anterior.quantity)) continue
    const costoAnterior = unitCost(anterior)
    return {
      ok: true, actual, anterior, fecha: s.created_at, costoAnterior,
      cambioPercent: ((actual.costoUnitario - costoAnterior) / costoAnterior) * 100,
      reduflacion: reduflacionDe(p, historial),
    }
  }
  return null
}
