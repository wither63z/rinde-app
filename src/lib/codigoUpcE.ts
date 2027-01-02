/**
 * Entrada: UPC-E de 8 dígitos (sistema, seis dígitos y verificador) · Proceso: repone los ceros que se omiten al imprimirlo
 * Salida: el mismo producto en UPC-A (12 dígitos), que es como se guarda y se valida; null si no es un UPC-E.
 */
export function upcEaUpcA(codigo: string): string | null {
  const m = /^([01])(\d{2})(\d)(\d)(\d)(\d)(\d)$/.exec(codigo)
  if (!m) return null
  const [, sistema = '', ab = '', c = '', d = '', e = '', f = '', control = ''] = m
  const cuerpo = /[012]/.test(f) ? `${ab}${f}0000${c}${d}${e}`
    : f === '3' ? `${ab}${c}00000${d}${e}`
      : f === '4' ? `${ab}${c}${d}00000${e}`
        : `${ab}${c}${d}${e}0000${f}`
  return sistema + cuerpo + control
}
