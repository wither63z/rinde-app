import { validarNoticias, type Investigacion } from './boletinNoticias.ts'
import { elegirNoticias, type ItemRss } from './boletinRss.ts'
import { corsHeaders, json, type ScanConfig } from './scanHandler.ts'

/** El boletín rota como máximo cada 6 h por centro de datos (Cache API). */
export const BOLETIN_TTL_S = 6 * 60 * 60

export interface BoletinDeps {
  /** Llama a Gemini con Google Search y devuelve texto + fuentes consultadas. */
  investigar(signal: AbortSignal): Promise<Investigacion>
  ahora(): Date
  /** Titulares de los feeds RSS (gratis, sin cupo). Se prueban antes que Gemini. */
  titulares?(signal: AbortSignal): Promise<ItemRss[]>
}

/**
 * Entrada: GET /api/gemini/boletin · Proceso: origen → método → titulares RSS → (si no hay) Gemini con Google Search → fuentes verificadas → Zod
 * Salida: 200 con noticias (cacheable 12 h) o 502 para que el cliente use su respaldo local
 */
export async function handleBoletin(request: Request, deps: BoletinDeps, cfg: ScanConfig): Promise<Response> {
  const origin = request.headers.get('origin')
  const cors = corsHeaders(origin, cfg)
  if (origin && !cors['Access-Control-Allow-Origin']) return json(403, { error: 'Origen no permitido.' })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } })
  if (request.method !== 'GET') return json(405, { error: 'Usa GET.' }, { ...cors, Allow: 'GET, OPTIONS' })
  const ok = (b: object) => json(200, b, { ...cors, 'Cache-Control': `public, max-age=${BOLETIN_TTL_S}` })
  try {
    const rss = deps.titulares ? elegirNoticias(await deps.titulares(AbortSignal.timeout(15_000)), deps.ahora()) : null
    if (rss) return ok(rss)
  } catch (e) {
    console.warn('boletin: fallo de RSS', e instanceof Error ? e.message.slice(0, 200) : 'desconocido')
  }
  try {
    const inv = await deps.investigar(AbortSignal.timeout(cfg.timeoutMs ?? 40_000))
    const boletin = validarNoticias(inv, deps.ahora())
    if (!boletin) console.warn('boletin: sin noticias válidas', inv.fuentes.length, inv.texto.slice(0, 300))
    if (!boletin) return json(502, { error: 'Boletín no disponible.' }, cors)
    return ok(boletin)
  } catch (e) {
    console.warn('boletin: fallo de Gemini', e instanceof Error ? e.message.slice(0, 200) : 'desconocido')
    return json(502, { error: 'Boletín no disponible.' }, cors)
  }
}
