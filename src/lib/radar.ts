import type { AlertType } from '../schemas/rinde.schemas'
import type { Category } from '../schemas/rinde.schemas'
import type { PriceAlert, Scan } from '../types/repositorio'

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

export interface ResumenRadar {
  /** Alertas verificadas de los últimos `dias`, más recientes primero. */
  topSemana: PriceAlert[]
  conteoSemana: Record<AlertType, number>
  /** Categorías con al menos una comparación, de mayor a menor ahorro promedio. */
  ranking: FilaRanking[]
}

const DIA_MS = 86_400_000

/** Fecha que cuenta para "esta semana": cuándo se vio el precio (el reporte). Verificar no lo rejuvenece. */
function fechaAlerta(a: PriceAlert): number {
  return Date.parse(a.created_at)
}

/**
 * Entrada: alertas, escaneos y fecha actual · Proceso: filtra la ventana y agrupa por categoría
 * Salida: top de la semana, conteo por tipo y ranking de ahorro por categoría
 */
export function resumenRadar(
  alertas: PriceAlert[],
  escaneos: Scan[],
  { ahora = Date.now(), dias = 7, limite = 5 } = {},
): ResumenRadar {
  const desde = ahora - dias * DIA_MS
  const semana = alertas
    .filter((a) => a.status === 'verificado')
    .filter((a) => {
      const t = fechaAlerta(a)
      return Number.isFinite(t) && t >= desde && t <= ahora
    })
    .sort((x, y) => fechaAlerta(y) - fechaAlerta(x))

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

  return { topSemana: semana.slice(0, limite), conteoSemana, ranking }
}
