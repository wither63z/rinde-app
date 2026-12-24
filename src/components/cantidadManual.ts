import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Resolver } from 'react-hook-form'
import { leerCantidadEtiqueta } from '../lib/cantidadEtiqueta'
import { rellenarNombres } from '../lib/nombresManual'
import type { UnidadLocal } from '../lib/unidadesEcuador'
import { manualCompareSchema, type ManualCompareInput, type ProductInput } from '../schemas/rinde.schemas'
import type { Par } from './afiliacion'

type ProductoEscrito = Omit<ProductInput, 'quantity'> & { quantity: string | number }
export type EntradaManual = { productA: ProductoEscrito; productB: ProductoEscrito }
type Parcial = { productA?: Partial<ProductoEscrito>; productB?: Partial<ProductoEscrito> }

function normalizarProducto<T extends Partial<ProductoEscrito>>(p: T, unidad: UnidadLocal) {
  return { ...p, quantity: leerCantidadEtiqueta(p.quantity, unidad) }
}

export function normalizarManual(e: EntradaManual, ajustes: Par): ManualCompareInput
export function normalizarManual(e: Parcial, ajustes: Par): { productA: Partial<ProductInput>; productB: Partial<ProductInput> }
export function normalizarManual(e: Parcial, ajustes: Par) {
  return {
    productA: normalizarProducto(e.productA ?? {}, ajustes.A.unidad),
    productB: normalizarProducto(e.productB ?? {}, ajustes.B.unidad),
  }
}

// Los nombres vacíos pasan como «Producto A/B». Los únicos datos que salen del formulario son números válidos.
export const conNombres = z.preprocess(rellenarNombres, manualCompareSchema) as unknown as typeof manualCompareSchema
const resolverNumerico = zodResolver(conNombres)
// Las opciones del resolver conservan las mismas rutas de campos; solo cambia el valor de quantity.
export const resolverManual = (ajustes: Par): Resolver<EntradaManual, unknown, ManualCompareInput> =>
  (entrada, contexto, opciones) => resolverNumerico(normalizarManual(entrada, ajustes), contexto, opciones as Parameters<typeof resolverNumerico>[2])
