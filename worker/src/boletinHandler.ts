import { validarNoticias, type Investigacion } from './boletinNoticias.ts'
import { corsHeaders, json, type ScanConfig } from './scanHandler.ts'

/** El boletín se regenera como máximo cada 12 h por centro de datos (Cache API). */
export const BOLETIN_TTL_S = 12 * 60 * 60

export interface BoletinDeps {
  /** Llama a Gemini con Google Search y devuelve texto + fuentes consultadas. */
  investigar(signal: AbortSignal): Promise<Investigacion>
  ahora(): Date
}

/**
 * Entrada: GET /api/gemini/boletin · Proceso: origen → método → Gemini con Google Search → fuentes verificadas → Zod
 * Salida: 200 con noticias (cacheable 12 h) o 502 para que el cliente use su respaldo local
 */
export async function handleBoletin(request: Request, deps: BoletinDeps, cfg: ScanConfig): Promise<Response> {
  const origin = request.headers.get('origin')
  const cors = corsHeaders(origin, cfg)
  if (origin && !cors['Access-Control-Allow-Origin']) return json(403, { error: 'Origen no permitido.' })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } })
  if (request.method !== 'GET') return json(405, { error: 'Usa GET.' }, { ...cors, Allow: 'GET, OPTIONS' })
  try {
    const inv = await deps.investigar(AbortSignal.timeout(cfg.timeoutMs ?? 40_000))
    const boletin = validarNoticias(inv, deps.ahora())
    if (!boletin) console.warn('boletin: sin noticias válidas', inv.fuentes.length, inv.texto.slice(0, 300))
    if (!boletin) return json(502, { error: 'Boletín no disponible.' }, cors)
    return json(200, boletin, { ...cors, 'Cache-Control': `public, max-age=${BOLETIN_TTL_S}` })
  } catch (e) {
    console.warn('boletin: fallo de Gemini', e instanceof Error ? e.message.slice(0, 200) : 'desconocido')
    return json(502, { error: 'Boletín no disponible.' }, cors)
  }
}
