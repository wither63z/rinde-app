import type { PriceAlert, Scan } from '../types/repositorio'
import { calculateRealCost } from './calculateRealCost'

export interface ResumenAhorro {
  duelos: number
  /** Dinero no gastado al comprar el ganador frente a pagar esa cantidad al costo unitario del perdedor. */
  ahorroAcumulado: number
  /** Promedio de savings_percent de los duelos con ganador (0–100). */
  ahorroPromedio: number
}

/**
 * Entrada: duelos guardados · Proceso: recalcula cada duelo con calculateRealCost
 * Salida: cantidad de duelos, ahorro acumulado en dinero y ahorro promedio
 */
export function resumenAhorro(scans: readonly Scan[]): ResumenAhorro {
  let ahorroAcumulado = 0
  let suma = 0
  let conGanador = 0
  for (const s of scans) {
    const r = calculateRealCost(s.product_a, s.product_b)
    if (!r.ok || r.winner === 'empate') continue
    const cantidadGanador = r.winner === 'A' ? s.product_a.quantity : s.product_b.quantity
    ahorroAcumulado += r.savingsPerUnit * cantidadGanador
    suma += r.savingsPercent
    conGanador += 1
  }
  return { duelos: scans.length, ahorroAcumulado, ahorroPromedio: conGanador ? suma / conGanador : 0 }
}

function fecha(a: PriceAlert): number {
  return Date.parse(a.verified_at ?? a.created_at)
}

/**
 * Entrada: alertas cargadas · Proceso: solo verificadas, de la más reciente a la más antigua
 * Salida: hasta `limite` alertas para el pulso de percha
 */
export function pulsoPercha(alertas: readonly PriceAlert[], limite = 3): PriceAlert[] {
  return alertas
    .filter((a) => a.status === 'verificado' && Number.isFinite(fecha(a)))
    .sort((x, y) => fecha(y) - fecha(x))
    .slice(0, limite)
}
