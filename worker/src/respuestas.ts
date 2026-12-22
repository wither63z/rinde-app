/** Respuestas HTTP comunes de los tres endpoints: JSON, CORS y cabeceras de seguridad. */

export const CABECERAS_SEGURIDAD = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
} as const

/** Lecturas de IA que le quedan a la persona en la última hora. */
export const CABECERA_CUPO = 'X-Rinde-Cuota-Restante'

export interface ConfigCors {
  allowedOrigins: string[]
}

export function corsHeaders(origin: string | null, cfg: ConfigCors): Record<string, string> {
  if (!origin || !cfg.allowedOrigins.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Expose-Headers': CABECERA_CUPO,
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
}

export function json(status: number, data: object, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra, ...CABECERAS_SEGURIDAD },
  })
}

/** Respuesta al preflight OPTIONS. */
export function preflight(cors: Record<string, string>): Response {
  return new Response(null, { status: 204, headers: { ...cors, ...CABECERAS_SEGURIDAD } })
}

/**
 * Entrada: consulta opcional del cupo y token · Proceso: la consulta sin interrumpir nunca la respuesta principal
 * Salida: la cabecera con el cupo, o ninguna si no se pudo saber (jamás un número inventado)
 */
export async function cabeceraCupo(consultar: ((token: string) => Promise<number | null>) | undefined, token: string): Promise<Record<string, string>> {
  try {
    const restante = await consultar?.(token)
    return typeof restante === 'number' && Number.isInteger(restante) && restante >= 0 ? { [CABECERA_CUPO]: String(restante) } : {}
  } catch {
    return {}
  }
}

/** Lee el cuerpo cortando en cuanto supera el límite (no confía en Content-Length). null = demasiado grande. */
export async function leerLimitado(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (declared > maxBytes) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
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
 * Entrada: petición y quien la atiende · Proceso: mide, registra y convierte un fallo inesperado (p. ej. Supabase caído)
 * en JSON con CORS, para que la app muestre su mensaje · Salida: siempre una respuesta limpia.
 * El registro lleva solo ruta, método, estado y duración: nunca cuerpos, tokens, orígenes ni el texto del error.
 */
export async function atender(request: Request, cfg: ConfigCors, responder: () => Promise<Response>): Promise<Response> {
  const inicio = Date.now()
  let respuesta: Response
  let error: string | undefined
  try {
    respuesta = await responder()
  } catch (e) {
    error = e instanceof Error ? e.name : 'desconocido'
    respuesta = json(503, { error: 'Servicio no disponible. Intenta otra vez.' }, corsHeaders(request.headers.get('origin'), cfg))
  }
  const registro = { evento: 'peticion', ruta: new URL(request.url).pathname, metodo: request.method, estado: respuesta.status, ms: Date.now() - inicio }
  if (error) console.error(JSON.stringify({ ...registro, error }))
  else console.log(JSON.stringify(registro))
  return respuesta
}
