import { MAX_BODY_BYTES, parseScanBody, providerStatusToHttp, type ScanBody } from '../../server/scanContract.ts'
import { cabeceraCupo, corsHeaders, json, leerLimitado, preflight, type ConfigCors } from './respuestas.ts'

/**
 * Lógica del endpoint de producción POST /api/gemini/scan, sin dependencias de Cloudflare.
 * index.ts conecta las dependencias reales; las pruebas usan dependencias simuladas.
 */

export interface ScanDeps {
  /** Devuelve el id del usuario si el token de Supabase es válido; null si no. */
  verifyUser(token: string): Promise<string | null>
  /** Registra una lectura y devuelve false si el usuario superó su cupo. */
  consumeQuota(token: string): Promise<boolean>
  /** Lecturas que quedan en la última hora, sin descontar. null si no se sabe. */
  remainingQuota?(token: string): Promise<number | null>
  /** Llama a Gemini y devuelve el texto JSON crudo (se valida con Zod en el cliente). */
  generate(body: ScanBody, signal: AbortSignal): Promise<string>
}

export interface ScanConfig extends ConfigCors {
  timeoutMs?: number
}

/**
 * Entrada: petición HTTP · Proceso: origen → método → sesión → cupo → tamaño/formato → Gemini
 * Salida: { text } con el JSON crudo de Gemini, o un error genérico sin detalles internos
 */
export async function handleScan(request: Request, deps: ScanDeps, cfg: ScanConfig): Promise<Response> {
  const origin = request.headers.get('origin')
  const cors = corsHeaders(origin, cfg)
  if (origin && !cors['Access-Control-Allow-Origin']) return json(403, { error: 'Origen no permitido.' })
  if (request.method === 'OPTIONS') return preflight(cors)
  if (request.method !== 'POST') return json(405, { error: 'Usa POST.' }, { ...cors, Allow: 'POST, OPTIONS' })
  if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json') {
    return json(415, { error: 'Se requiere JSON.' }, cors)
  }

  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!token || !(await deps.verifyUser(token))) return json(401, { error: 'Inicia sesión para usar la IA.' }, cors)

  const raw = await leerLimitado(request, MAX_BODY_BYTES)
  if (raw === null) return json(413, { error: 'Las fotos son demasiado grandes.' }, cors)
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'JSON inválido.' }, cors)
  }
  const parsed = parseScanBody(body)
  if (!parsed.ok) return json(400, { error: parsed.error }, cors)

  // El cupo se consume solo con una petición válida, justo antes de gastar en Gemini.
  if (!(await deps.consumeQuota(token))) {
    const cupo = await cabeceraCupo(deps.remainingQuota, token)
    return json(429, { error: 'Llegaste al límite de lecturas por hora. Usa el ajuste manual.' }, { ...cors, ...cupo, 'Retry-After': '600' })
  }

  // En paralelo con Gemini: saber el cupo no alarga la lectura.
  const cupo = cabeceraCupo(deps.remainingQuota, token)
  try {
    const text = await deps.generate(parsed.data, AbortSignal.timeout(cfg.timeoutMs ?? 30_000))
    return json(200, { text }, { ...cors, ...(await cupo) })
  } catch (error) {
    return json(providerStatusToHttp(error), { error: 'Gemini no pudo procesar las imágenes.' }, { ...cors, ...(await cupo) })
  }
}
