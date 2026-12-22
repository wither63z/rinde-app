// No quitar separadores internos. Una entrada incompleta o ambigua nunca es cero.
function leer(valor: unknown, moneda: boolean, medida = false): number {
  if (typeof valor === 'number') return valor
  if (typeof valor !== 'string') return NaN
  const texto = moneda ? valor.trim().replace(/^\$\s*/, '') : valor.trim()
  if (!/^(?:\d+|\d*[.,]\d+)$/.test(texto)) return NaN
  if (moneda && /[.,]\d{3}/.test(texto)) return NaN
  // Evitar interpretar grupos de miles pegados como cantidades decimales.
  if (!moneda && !medida && /^[1-9]\d{0,2}[.,]\d{3}$/.test(texto)) return NaN
  const n = Number(texto.replace(',', '.'))
  return Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER / 100 ? n : NaN
}

export const leerMonto = (valor: unknown) => leer(valor, true)
export const leerCantidad = (valor: unknown) => leer(valor, false)

// En una medida, un único punto o coma es decimal. No admite grupos de miles mezclados.
export const leerCantidadMedida = (valor: unknown) => leer(valor, false, true)
export const separadorMedida = 'Para una medida, usa coma o punto decimal, sin separador de miles.'
export const leerCantidadSegunUnidad = (valor: unknown, unidad: string) =>
  unidad && unidad !== 'unidades' && unidad !== 'usos' ? leerCantidadMedida(valor) : leerCantidad(valor)
