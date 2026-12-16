import type { AlertType } from '../schemas/rinde.schemas'
import type { NotaBoletin } from '../schemas/boletin.schemas'
import type { PriceAlert } from '../types/repositorio'

export const FILTROS_MURO = ['todas', 'ofertas', 'engaños', 'trae_menos', 'boletin_ia'] as const
export type FiltroMuro = (typeof FILTROS_MURO)[number]

/** Elemento del muro del Radar: un reporte comunitario o una nota del boletín. */
export type ItemMuro = { tipo: 'alerta'; alerta: PriceAlert } | { tipo: 'boletin'; nota: NotaBoletin }

const TIPOS_POR_FILTRO: Record<'ofertas' | 'engaños' | 'trae_menos', readonly AlertType[]> = {
  ofertas: ['oferta_real'],
  engaños: ['oferta_falsa', 'cobro_irregular'],
  trae_menos: ['reduflacion'],
}

/**
 * Entrada: fechas ISO de alertas y noticias, y la última visita (o null si nunca entró)
 * Proceso: cuenta las posteriores a la visita (fechas inválidas no cuentan)
 * Salida: cantidad de no leídos
 */
export function contarNuevas(fechas: readonly string[], ultimaVisita: string | null): number {
  const desde = ultimaVisita === null ? Number.NEGATIVE_INFINITY : Date.parse(ultimaVisita)
  if (Number.isNaN(desde)) return 0
  return fechas.filter((f) => {
    const t = Date.parse(f)
    return Number.isFinite(t) && t > desde
  }).length
}

/** Texto de la insignia: "1"…"9", "+9" desde 10, null si no hay nada nuevo. */
export function textoInsignia(n: number): string | null {
  if (!Number.isFinite(n) || n <= 0) return null
  return n >= 10 ? '+9' : String(Math.floor(n))
}

/** Entrada: muro completo y filtro elegido · Salida: solo los elementos de ese tipo, en el mismo orden. */
export function filtrarMuro(items: readonly ItemMuro[], filtro: FiltroMuro): ItemMuro[] {
  if (filtro === 'todas') return [...items]
  if (filtro === 'boletin_ia') return items.filter((i) => i.tipo === 'boletin')
  const tipos = TIPOS_POR_FILTRO[filtro]
  return items.filter((i) => i.tipo === 'alerta' && tipos.includes(i.alerta.alert_type))
}

/**
 * Entrada: alerta y la visita al Radar anterior a esta (null si nunca entró)
 * Proceso: misma regla que el contador (verificada y publicada después de esa visita)
 * Salida: si se marca como «Nuevo» en el muro
 */
export function esAlertaNueva(alerta: Pick<PriceAlert, 'status' | 'created_at' | 'verified_at'>, vistoAntes: string | null): boolean {
  return alerta.status === 'verificado' && contarNuevas([alerta.verified_at ?? alerta.created_at], vistoAntes) === 1
}

/** Entrada: alertas · Salida: fechas de publicación de las verificadas (lo único que cuenta el globo del Radar). */
export function fechasParaContador(alertas: readonly Pick<PriceAlert, 'status' | 'created_at' | 'verified_at'>[]): string[] {
  return alertas.filter((a) => a.status === 'verificado').map((a) => a.verified_at ?? a.created_at)
}

/**
 * Entrada: consulta de alertas y cómo aplicar las fechas · Proceso: aplica solo si la consulta responde
 * Salida: promesa que nunca rechaza (si falla, quien llama conserva el último conteo)
 */
export async function refrescarConteo(consulta: () => Promise<readonly PriceAlert[]>, aplicar: (fechas: string[]) => void): Promise<void> {
  try { aplicar(fechasParaContador(await consulta())) } catch { /* sin red: se queda el último estado */ }
}
