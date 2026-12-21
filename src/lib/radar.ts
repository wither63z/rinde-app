import type { AlertType } from '../schemas/rinde.schemas'
import type { Category } from '../schemas/rinde.schemas'
import type { PriceAlert, Scan } from '../types/repositorio'
import { calculateRealCost } from './calculateRealCost'
import { resumenAhorro } from './resumenInicio'

/**
 * Datos del Radar de Ahorro calculados en TypeScript puro (sin red), para la UI de Codex.
 * Mismo resultado con el repositorio mock o con Supabase.
 */

export interface FilaRanking {
  category: Category
  comparaciones: number
  /** Promedio de savings_percent (0–100). Los empates cuentan como 0. */
  ahorroPromedio: number
  ahorroMaximo: number
}

export interface MejorAhorro {
  /** Producto que convenía en la comparación. */
  product_name: string
  /** 0–100, recalculado con calculateRealCost. */
  ahorroPercent: number
}

export interface ResumenRadar {
  /** Alertas verificadas de los últimos `dias`, más recientes primero. */
  topSemana: PriceAlert[]
  conteoSemana: Record<AlertType, number>
  /** Categorías con al menos una comparación, de mayor a menor ahorro promedio. */
  ranking: FilaRanking[]
  /** Dólares ahorrados en las comparaciones de los últimos `dias` (misma cuenta que «Tu ahorro real»). */
  ahorroSemana: number
  /** Comparación de la semana con mayor porcentaje; null si no hubo ganador. Si empatan, la más reciente. */
  mejorAhorro: MejorAhorro | null
}

const DIA_MS = 86_400_000

/** Fecha que cuenta para "esta semana": cuándo se vio el precio (el reporte). Verificar no lo rejuvenece. */
function fechaCreacion(x: { created_at: string }): number {
  return Date.parse(x.created_at)
}

/** Entrada: escaneos de la semana · Proceso: recalcula cada duelo · Salida: el de mayor % de ahorro, o null */
function mayorAhorro(escaneos: Scan[]): MejorAhorro | null {
  let mejor: MejorAhorro | null = null
  for (const s of [...escaneos].sort((x, y) => fechaCreacion(y) - fechaCreacion(x))) {
    const r = calculateRealCost(s.product_a, s.product_b)
    if (!r.ok || r.winner === 'empate' || r.savingsPercent <= (mejor?.ahorroPercent ?? 0)) continue
    mejor = { product_name: (r.winner === 'A' ? s.product_a : s.product_b).product_name, ahorroPercent: r.savingsPercent }
  }
  return mejor
}

/**
 * Entrada: alertas, escaneos y fecha actual · Proceso: filtra la ventana y agrupa por categoría
 * Salida: top y ahorro de la semana, conteo por tipo y ranking histórico de ahorro por categoría
 */
export function resumenRadar(
  alertas: PriceAlert[],
  escaneos: Scan[],
  { ahora = Date.now(), dias = 7, limite = 5 } = {},
): ResumenRadar {
  const desde = ahora - dias * DIA_MS
  const enVentana = (x: { created_at: string }) => fechaCreacion(x) >= desde && fechaCreacion(x) <= ahora
  const semana = alertas
    .filter((a) => a.status === 'verificado' && enVentana(a))
    .sort((x, y) => fechaCreacion(y) - fechaCreacion(x))
  const escaneosSemana = escaneos.filter(enVentana)

  const conteoSemana: Record<AlertType, number> = { oferta_real: 0, oferta_falsa: 0, reduflacion: 0, cobro_irregular: 0 }
  for (const a of semana) conteoSemana[a.alert_type] += 1

  const grupos = new Map<Category, number[]>()
  for (const s of escaneos) {
    if (!Number.isFinite(s.savings_percent)) continue
    const cat = s.category ?? 'otro'
    grupos.set(cat, [...(grupos.get(cat) ?? []), s.savings_percent])
  }
  const ranking: FilaRanking[] = [...grupos].map(([category, valores]) => ({
    category,
    comparaciones: valores.length,
    ahorroPromedio: valores.reduce((t, v) => t + v, 0) / valores.length,
    ahorroMaximo: Math.max(...valores),
  }))
  ranking.sort((x, y) => y.ahorroPromedio - x.ahorroPromedio || y.comparaciones - x.comparaciones)

  return {
    topSemana: semana.slice(0, limite),
    conteoSemana,
    ranking,
    ahorroSemana: resumenAhorro(escaneosSemana).ahorroAcumulado,
    mejorAhorro: mayorAhorro(escaneosSemana),
  }
}
