import { MAX_BODY_BYTES, parseScanBody, providerStatusToHttp, type ScanBody } from '../../server/scanContract.ts'

/**
 * Lógica del endpoint de producción POST /api/gemini/scan, sin dependencias de Cloudflare.
 * index.ts conecta las dependencias reales; las pruebas usan dependencias simuladas.
 */

export interface ScanDeps {
  /** Devuelve el id del usuario si el token de Supabase es válido; null si no. */
  verifyUser(token: string): Promise<string | null>
  /** Registra una lectura y devuelve false si el usuario superó su cupo. */
  consumeQuota(token: string): Promise<boolean>
  /** Llama a Gemini y devuelve el texto JSON crudo (se valida con Zod en el cliente). */
  generate(body: ScanBody, signal: AbortSignal): Promise<string>
}

export interface ScanConfig {
  allowedOrigins: string[]
  timeoutMs?: number
}

export function corsHeaders(origin: string | null, cfg: ScanConfig): Record<string, string> {
  if (!origin || !cfg.allowedOrigins.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
}

export function json(status: number, data: object, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  })
}

/** Lee el cuerpo cortando en cuanto supera el límite (no confía en Content-Length). */
async function readLimited(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (declared > MAX_BODY_BYTES) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const all = new Uint8Array(size)
  let offset = 0
  for (const c of chunks) {
    all.set(c, offset)
    offset += c.byteLength
  }
  return new TextDecoder().decode(all)
}

/**
 * Entrada: petición HTTP · Proceso: origen → método → sesión → cupo → tamaño/formato → Gemini
 * Salida: { text } con el JSON crudo de Gemini, o un error genérico sin detalles internos
 */
export async function handleScan(request: Request, deps: ScanDeps, cfg: ScanConfig): Promise<Response> {
  const origin = request.headers.get('origin')
  const cors = corsHeaders(origin, cfg)
  if (origin && !cors['Access-Control-Allow-Origin']) return json(403, { error: 'Origen no permitido.' })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (request.method !== 'POST') return json(405, { error: 'Usa POST.' }, { ...cors, Allow: 'POST, OPTIONS' })
  if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json') {
    return json(415, { error: 'Se requiere JSON.' }, cors)
  }

  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!token || !(await deps.verifyUser(token))) return json(401, { error: 'Inicia sesión para usar la IA.' }, cors)

  const raw = await readLimited(request)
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
    return json(429, { error: 'Llegaste al límite de lecturas por hora. Usa el ajuste manual.' }, { ...cors, 'Retry-After': '600' })
  }

  try {
    const text = await deps.generate(parsed.data, AbortSignal.timeout(cfg.timeoutMs ?? 30_000))
    return json(200, { text }, cors)
  } catch (error) {
    return json(providerStatusToHttp(error), { error: 'Gemini no pudo procesar las imágenes.' }, cors)
  }
}
