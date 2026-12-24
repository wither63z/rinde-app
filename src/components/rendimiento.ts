import { productInputSchema } from '../schemas/rinde.schemas'
import { aUnidadBase, sonComparables, unidadBase } from '../lib/unidadesEcuador'
import { evaluarAfiliacion, type Par } from './afiliacion'
import { leerCantidad } from '../lib/decimal'
import { leerCantidadEtiqueta } from '../lib/cantidadEtiqueta'

export type Datos = { product_name?: string; price?: number; quantity?: number }
export type Base = 'contenido' | 'usos' | 'dias' | 'peso'
export type Rendimiento = { base: Base; A: string | number; B: string | number }
export const SIN_RENDIMIENTO: Rendimiento = { base: 'contenido', A: '', B: '' }

export const aerosol = (p: Datos) => /\b(spray|aerosol)\b/i.test(p.product_name ?? '')

export function gramos(p: Datos, ajustes: Par['A']) {
  const medida = aUnidadBase(p.quantity ?? NaN, ajustes.unidad)
  return medida?.unit === 'g' ? medida.cantidad : null
}

// Solo una precaución para los formatos escritos explícitamente. Nunca deducir duración del nombre.
export function requiereRendimiento(a: Datos, b: Datos, ajustes: Par) {
  if (!sonComparables(ajustes.A.unidad, ajustes.B.unidad)) return true
  if (ajustes.A.unidad === 'usos') return false
  const barra = (p: Datos) => /\bbarra\b/i.test(p.product_name ?? '')
  return (aerosol(a) && barra(b)) || (aerosol(b) && barra(a))
}

// Solo para esta vista, cada unidad contada es un día o un uso. No guardar
// estos valores en el historial de contenidos ni modificar la lectura original.
export function estimar(a: Datos, b: Datos, ajustes: Par, r: Rendimiento) {
  if (r.base === 'contenido') return null
  // Validar cada etiqueta por separado. El contrato conjunto exige unidades iguales.
  const valida = (p: Datos, lado: 'A' | 'B') => productInputSchema.safeParse({
    ...p, product_name: p.product_name?.trim() || lado, unit: unidadBase(ajustes[lado].unidad),
  }).success
  if (!valida(a, 'A') || !valida(b, 'B')) return null
  const unidad = r.base === 'peso' ? 'g' : r.base === 'dias' ? 'unidades' : 'usos'
  const cantidad = (p: Datos, lado: 'A' | 'B') => {
    if (r.base === 'peso') return gramos(p, ajustes[lado]) ?? leerCantidadEtiqueta(r[lado], 'g')
    const n = leerCantidad(r[lado])
    return r.base === 'dias' && !Number.isSafeInteger(n) ? NaN : n
  }
  const ev = evaluarAfiliacion({
    A: { ...a, quantity: cantidad(a, 'A') },
    B: { ...b, quantity: cantidad(b, 'B') },
  }, { A: { ...ajustes.A, unidad }, B: { ...ajustes.B, unidad } })
  if (!ev.ok) return null
  const A = ev.a.costoUnitario
  const B = ev.b.costoUnitario
  if (![A, B].every(n => Number.isFinite(n) && n > 0)) return null
  return { A, B, ganador: ev.ganador }
}
