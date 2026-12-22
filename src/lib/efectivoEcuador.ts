/** Billetes y monedas de uso corriente en Ecuador, en centavos. Los de $50 y $100 casi nunca se dan como vuelto. */
const PIEZAS = [2000, 1000, 500, 100, 50, 25, 10, 5, 1] as const

/** Tope de seguridad: por encima de esto el dato es un error de tecleo. */
const MAXIMO_USD = 100_000

export interface PiezaVuelto {
  /** Valor en dólares: 20, 10, 5, 1, 0.5, 0.25, 0.1, 0.05 o 0.01. */
  valor: number
  tipo: 'billete' | 'moneda'
  cantidad: number
}

export type Vuelto =
  | { ok: true; vuelto: number; desglose: PiezaVuelto[] }
  | { ok: false; motivo: 'datos_invalidos'; mensaje: string }
  | { ok: false; motivo: 'pago_insuficiente'; mensaje: string; falta: number }

const valido = (usd: number) => Number.isFinite(usd) && usd >= 0 && usd <= MAXIMO_USD

/** Dólares → centavos enteros. El ajuste relativo corrige casos como 1,005 × 100 = 100,49999. */
function centavos(usd: number): number {
  return Math.round(usd * 100 * (1 + Number.EPSILON))
}

/**
 * Entrada: importe en dólares · Proceso: redondea al múltiplo de 5 centavos más cercano (trabaja en centavos enteros)
 * Salida: importe para pagar sin monedas de 1 centavo, o NaN si el dato no es válido
 */
export function redondeoCincoCentavos(usd: number): number {
  return valido(usd) ? (Math.round(centavos(usd) / 5) * 5) / 100 : Number.NaN
}

/**
 * Entrada: total de la compra y con cuánto paga · Proceso: resta en centavos y reparte de la pieza mayor a la menor
 * Salida: vuelto exacto con la menor cantidad de billetes y monedas, o cuánto falta
 */
export function calcularVuelto(total: number, pagoCon: number): Vuelto {
  if (!valido(total) || !valido(pagoCon)) return { ok: false, motivo: 'datos_invalidos', mensaje: 'Revisa el total y con cuánto pagas' }
  const diferencia = centavos(pagoCon) - centavos(total)
  if (diferencia < 0) return { ok: false, motivo: 'pago_insuficiente', mensaje: 'Lo que pagas no alcanza para el total', falta: -diferencia / 100 }
  let resto = diferencia
  const desglose = PIEZAS.flatMap((pieza): PiezaVuelto[] => {
    const cantidad = Math.floor(resto / pieza)
    resto -= cantidad * pieza
    return cantidad ? [{ valor: pieza / 100, tipo: pieza >= 500 ? 'billete' : 'moneda', cantidad }] : []
  })
  return { ok: true, vuelto: diferencia / 100, desglose }
}
