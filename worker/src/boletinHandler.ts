import { validarNoticias, type Investigacion } from './boletinNoticias.ts'
import { elegirNoticias, type ItemRss } from './boletinRss.ts'
import { corsHeaders, json, preflight } from './respuestas.ts'
import type { ScanConfig } from './scanHandler.ts'

/** El boletín rota como máximo cada 2 h por centro de datos (Cache API). */
export const BOLETIN_TTL_S = 2 * 60 * 60

/** Solo un 200 se guarda en caché: un 502 no debe quedarse 2 h en el navegador tapando las noticias. */
export function cacheBoletin(status: number): string {
  return status === 200 ? `public, max-age=${BOLETIN_TTL_S}` : 'no-store'
}

export interface BoletinDeps {
  /** Llama a Gemini con Google Search y devuelve texto + fuentes consultadas. */
  investigar(signal: AbortSignal): Promise<Investigacion>
  ahora(): Date
  /** Titulares de los feeds RSS (gratis, sin cupo). Se prueban antes que Gemini. */
  titulares?(signal: AbortSignal): Promise<ItemRss[]>
}

/**
 * Entrada: GET /api/gemini/boletin · Proceso: origen → método → titulares RSS → (si no hay) Gemini con Google Search → fuentes verificadas → Zod
 * Salida: 200 con noticias (cacheable 2 h) o 502 para que el cliente use su respaldo local
 */
export async function handleBoletin(request: Request, deps: BoletinDeps, cfg: ScanConfig): Promise<Response> {
  const origin = request.headers.get('origin')
  const cors = corsHeaders(origin, cfg)
  if (origin && !cors['Access-Control-Allow-Origin']) return json(403, { error: 'Origen no permitido.' })
  if (request.method === 'OPTIONS') return preflight({ ...cors, 'Access-Control-Allow-Methods': 'GET, OPTIONS' })
  if (request.method !== 'GET') return json(405, { error: 'Usa GET.' }, { ...cors, Allow: 'GET, OPTIONS' })
  const ok = (b: object) => json(200, b, { ...cors, 'Cache-Control': `public, max-age=${BOLETIN_TTL_S}` })
  try {
    const items = deps.titulares ? await deps.titulares(AbortSignal.timeout(15_000)) : []
    const rss = items.length ? elegirNoticias(items, deps.ahora()) : null
    console.log(JSON.stringify({ evento: 'boletin_rss', items: items.length, notas: rss?.notas.length ?? 0 }))
    if (rss) return ok(rss)
  } catch (e) {
    console.warn(JSON.stringify({ evento: 'boletin_rss', error: e instanceof Error ? e.name : 'desconocido' }))
  }
  try {
    const inv = await deps.investigar(AbortSignal.timeout(cfg.timeoutMs ?? 40_000))
    const boletin = validarNoticias(inv, deps.ahora())
    console.log(JSON.stringify({ evento: 'boletin_gemini', estado: boletin ? 'ok' : 'sin_notas_validas', fuentes: inv.fuentes.length, notas: boletin?.notas.length ?? 0 }))
    if (!boletin) return json(502, { error: 'Boletín no disponible.' }, cors)
    return ok(boletin)
  } catch (e) {
    const estado = typeof e === 'object' && e !== null && 'status' in e ? String((e as { status: unknown }).status) : e instanceof Error ? e.name : 'desconocido'
    console.warn(JSON.stringify({ evento: 'boletin_gemini', estado }))
    return json(502, { error: 'Boletín no disponible.' }, cors)
  }
}
