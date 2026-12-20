import type { PriceAlert } from '../types/repositorio'
import { normalizeText } from './normalizeText'

export const VENTANA_DUPLICADOS_MS = 72 * 60 * 60 * 1000
const VACIAS = new Set(['de', 'la', 'el', 'en', 'por', 'con', 'para', 'los', 'las', 'del', 'y', 'a'])
const MEDIDA = /^(\d+(?:[.,]\d+)?)(g|gr|kg|ml|l|lt)$/

/** Normaliza 1000 g = 1 kg y 1000 ml = 1 l para comparar cantidades escritas distinto. */
function unidad(valor: string, u: string): string {
  const n = Number(valor.replace(',', '.'))
  if (u === 'kg') return `${n * 1000}g`
  if (u === 'l' || u === 'lt') return `${n * 1000}ml`
  return `${n}${u === 'gr' ? 'g' : u}`
}

/**
 * Entrada: nombre libre de un producto
 * Proceso: sin tildes ni mayúsculas, une "1 kg" en "1kg", normaliza unidades y quita artículos y conectores
 * Salida: conjunto de palabras significativas
 */
export function palabrasClave(nombre: string): Set<string> {
  const base = normalizeText(nombre).replace(/(\d)\s+(g|gr|kg|ml|l|lt)\b/g, '$1$2').replace(/[^a-z0-9.,\s]/g, ' ')
  const palabras = base.split(/\s+/).filter((p) => p !== '' && !VACIAS.has(p))
  return new Set(palabras.map((p) => {
    const m = MEDIDA.exec(p)
    return m && m[1] && m[2] ? unidad(m[1], m[2]) : p
  }))
}

/** Similitud de Jaccard entre las palabras significativas de dos nombres (0 a 1). */
export function similitud(a: string, b: string): number {
  const pa = palabrasClave(a)
  const pb = palabrasClave(b)
  if (pa.size === 0 || pb.size === 0) return 0
  const comunes = [...pa].filter((p) => pb.has(p)).length
  return comunes / (pa.size + pb.size - comunes)
}

type Comparable = Pick<PriceAlert, 'product_name' | 'store_name' | 'alert_type'>
type ConFecha = Comparable & Pick<PriceAlert, 'created_at'>

/** Mismo local y tipo, y nombres con al menos 60 % de palabras en común. */
export function sonDuplicadas(a: Comparable, b: Comparable): boolean {
  return a.alert_type === b.alert_type
    && normalizeText(a.store_name ?? '') === normalizeText(b.store_name ?? '')
    && similitud(a.product_name, b.product_name) >= 0.6
}

const cercanas = (a: ConFecha, b: ConFecha) =>
  Math.abs(Date.parse(a.created_at) - Date.parse(b.created_at)) <= VENTANA_DUPLICADOS_MS

export interface AlertaAgrupada { alerta: PriceAlert; confirmaciones: number }

/** La principal es la verificada más reciente; si no hay, la pendiente más antigua. */
function principal(grupo: PriceAlert[]): PriceAlert {
  const fecha = (x: PriceAlert) => Date.parse(x.created_at)
  const verificadas = grupo.filter((x) => x.status === 'verificado').sort((x, y) => fecha(y) - fecha(x))
  return verificadas[0] ?? [...grupo].sort((x, y) => fecha(x) - fecha(y))[0] ?? grupo[0]!
}

/**
 * Entrada: alertas del muro
 * Proceso: agrupa las duplicadas dentro de 72 h y elige una principal por grupo
 * Salida: una alerta por grupo con cuántos reportes la confirman, en el orden original
 */
export function deduplicarAlertas(alertas: readonly PriceAlert[]): AlertaAgrupada[] {
  const grupos: PriceAlert[][] = []
  for (const a of alertas) {
    const g = grupos.find((gr) => gr.some((b) => sonDuplicadas(a, b) && cercanas(a, b)))
    if (g) g.push(a)
    else grupos.push([a])
  }
  return grupos.map((g) => ({ alerta: principal(g), confirmaciones: g.length }))
}

/** Busca un reporte parecido de las últimas 72 h antes de publicar uno nuevo. */
export function buscarDuplicadoReciente(nuevo: Comparable, existentes: readonly PriceAlert[], ahora = Date.now()): PriceAlert | null {
  return existentes.find((e) => ahora - Date.parse(e.created_at) <= VENTANA_DUPLICADOS_MS && sonDuplicadas(nuevo, e)) ?? null
}
