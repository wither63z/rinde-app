import { ajustesDesde, evaluarConAjustes, type AjustesProducto } from '../lib/ajustesProducto'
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

// El borrador base solo conserva unidades normalizadas. Guardar la presentación en la misma clave.
export function guardarManual(valores: unknown, par: Par) {
  guardarBorrador(valores)
  try {
    const raw = localStorage.getItem(CLAVE_BORRADOR)
    if (!raw) return
    const extra = ({ unidad, descuento }: Ajuste) => ({ unidad, descuento })
    localStorage.setItem(CLAVE_BORRADOR, JSON.stringify({ ...JSON.parse(raw), A: extra(par.A), B: extra(par.B) }))
  } catch { /* El almacenamiento puede estar desactivado. */ }
}

export function recuperar(lado: keyof Par, base: ReturnType<typeof ajustesDesde>): Ajuste {
  try {
    const valor: unknown = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) ?? '{}')[lado]
    if (valor && typeof valor === 'object' && 'unidad' in valor && typeof valor.unidad === 'string' && esUnidadLocal(valor.unidad)) {
      const descuento = descuentos.find(d => 'descuento' in valor && valor.descuento === d)
      return { ...base, unidad: valor.unidad, descuento }
    }
  } catch { /* Sin borrador válido. */ }
  return base
}
