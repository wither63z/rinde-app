/** Nombre que se usa si la persona deja el campo vacío en Manual: el resultado sale igual. */
export const NOMBRE_POR_DEFECTO = { productA: 'Producto A', productB: 'Producto B' } as const

type ConNombre = { product_name?: unknown }

/**
 * Entrada: valores del formulario Manual · Proceso: rellena nombres vacíos con «Producto A/B»
 * Salida: los mismos valores, listos para validar. No toca precio, cantidad ni unidad.
 */
export function rellenarNombres(valores: unknown): unknown {
  if (typeof valores !== 'object' || valores === null) return valores
  const v = valores as Record<string, unknown>
  const fijar = (clave: keyof typeof NOMBRE_POR_DEFECTO) => {
    const p = (v[clave] ?? {}) as ConNombre
    const nombre = typeof p.product_name === 'string' ? p.product_name.trim() : ''
    return { ...p, product_name: nombre || NOMBRE_POR_DEFECTO[clave] }
  }
  return { ...v, productA: fijar('productA'), productB: fijar('productB') }
}
