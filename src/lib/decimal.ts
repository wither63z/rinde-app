// No quitar separadores internos. Una entrada incompleta o ambigua nunca es cero.
function leer(valor: unknown, moneda: boolean): number {
  if (typeof valor === 'number') return valor
  if (typeof valor !== 'string') return NaN
  const texto = moneda ? valor.trim().replace(/^\$\s*/, '') : valor.trim()
  if (!/^(?:\d+|\d*[.,]\d+)$/.test(texto)) return NaN
  if (moneda && /[.,]\d{3}/.test(texto)) return NaN
  // Evitar interpretar grupos de miles pegados como cantidades decimales.
  if (!moneda && /^[1-9]\d{0,2}[.,]\d{3}$/.test(texto)) return NaN
  const n = Number(texto.replace(',', '.'))
  return Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER / 100 ? n : NaN
}

export const leerMonto = (valor: unknown) => leer(valor, true)
export const leerCantidad = (valor: unknown) => leer(valor, false)
