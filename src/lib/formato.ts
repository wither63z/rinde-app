/** Formato visible de Ecuador (USD con coma decimal): $4,50 · $0,225. Solo presentación; no redondea cálculos. */
const cache = new Map<number, Intl.NumberFormat>()

export function dinero(n: number, decimales = 2): string {
  let f = cache.get(decimales)
  if (!f) {
    f = new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    })
    cache.set(decimales, f)
  }
  return f.format(n)
}

/** Costo por unidad con 3 decimales si es menor a $1 (ej. $0,225 por uso). Lo que redondea a 1 sale como $1,00, no $1,000. */
export function costoUnitario(n: number): string {
  return dinero(n, n < 0.9995 ? 3 : 2)
}

/** Número sin moneda con coma decimal (cantidades). */
export function numero(n: number, maxDecimales = 2): string {
  return n.toLocaleString('es-EC', { maximumFractionDigits: maxDecimales })
}
