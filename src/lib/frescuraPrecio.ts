import { palabraParecida } from './busquedaAproximada'
import { normalizeText, palabrasDe } from './textoNormal'
import { contarNuevas, textoInsignia } from './radarNotificaciones'
import { CIUDADES_SUGERIDAS, type TipoLocal } from '../schemas/listaCompra.schemas'

/** Un precio comunitario de más de 15 días ya no es confiable para decidir en percha. */
export const DIAS_VENCIMIENTO = 15
export const AVISO_VENCIDO = 'Precio de hace más de 15 días, verifica en percha'
const DIA_MS = 86_400_000

export interface Frescura {
  /** "Hoy", "Ayer", "Hace 4 días" o "Fecha desconocida". */
  texto: string
  dias: number | null
  vencido: boolean
}

/** Días de calendario entre dos instantes en hora de Ecuador (UTC−5, sin horario de verano). */
function diaEcuador(t: number): number {
  return Math.floor((t - 5 * 3_600_000) / DIA_MS)
}

/** Entrada: fecha ISO del registro y ahora · Salida: antigüedad en lenguaje claro y si está vencido (> 15 días). */
export function frescura(fechaIso: string, ahora: Date = new Date()): Frescura {
  const t = Date.parse(fechaIso)
  if (!Number.isFinite(t)) return { texto: 'Fecha desconocida', dias: null, vencido: false }
  const dias = Math.max(0, diaEcuador(ahora.getTime()) - diaEcuador(t))
  const texto = dias === 0 ? 'Hoy' : dias === 1 ? 'Ayer' : `Hace ${dias} días`
  return { texto, dias, vencido: dias > DIAS_VENCIMIENTO }
}

/** Fecha límite (ISO) para verificar: un reporte más viejo ya no recibe el sello de verificado. */
export function limiteVerificacion(ahora: Date = new Date()): string {
  return new Date(ahora.getTime() - (DIAS_VENCIMIENTO + 1) * DIA_MS).toISOString()
}

/** Contador de novedades frente a rinde:radar_visto_en:v1: "1"…"9", "+9" o null. */
export function insigniaNovedades(fechas: readonly string[], vistoEn: string | null): string | null {
  return textoInsignia(contarNuevas(fechas, vistoEn))
}

/** Palabras con que se reconoce cada tipo de local en un texto libre (tienda, descripción). */
const PALABRAS_LOCAL: Record<TipoLocal, readonly string[]> = {
  supermercado: ['supermercado', 'super', 'hipermercado', 'comisariato'],
  descuento: ['descuento', 'outlet', 'bodega'],
  mercado: ['mercado', 'feria'],
  tienda_barrio: ['tienda', 'barrio', 'abarrotes', 'despensa'],
}

/** Una ciudad bien escrita se busca tal cual: «Cuenca» no debe encontrar «cuenta». */
const ciudadConocida = (ciudad: string) => CIUDADES_SUGERIDAS.some((c) => normalizeText(c) === normalizeText(ciudad))

/**
 * Entrada: texto del registro (producto, tienda, descripción) y filtros opcionales
 * Proceso: busca producto, ciudad y tipo de local sin tildes ni mayúsculas; producto y ciudad perdonan errores de tecleo
 * Salida: true si el registro coincide con todos los filtros elegidos
 */
export function coincideLugar(texto: string, filtro: { producto?: string; ciudad?: string; local?: TipoLocal | null }): boolean {
  const t = normalizeText(texto)
  const palabras = palabrasDe(t)
  // Palabra completa o su comienzo («super» encuentra «supermercado», pero «mercado» no).
  const tiene = (buscada: string) => {
    const b = normalizeText(buscada).trim()
    return b.includes(' ') ? t.includes(b) : palabras.some((p) => p.startsWith(b))
  }
  // Se compara contra las palabras sueltas, no contra fragmentos: «pan» no debe encontrar «champán».
  const parecido = (buscado: string) => palabrasDe(buscado).every((b) => palabras.some((p) => palabraParecida(p, b)))
  if (filtro.producto?.trim() && !parecido(filtro.producto)) return false
  if (filtro.ciudad?.trim() && !(ciudadConocida(filtro.ciudad) ? tiene(filtro.ciudad) : parecido(filtro.ciudad))) return false
  if (filtro.local && !PALABRAS_LOCAL[filtro.local].some(tiene)) return false
  return true
}
