import type { IncomingMessage, ServerResponse } from 'node:http'
import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { aiScanResponseSchema } from '../src/schemas/rinde.schemas.ts'

const PROMPT = `Eres un lector de etiquetas de supermercado.
Analiza la(s) imagen(es) y devuelve SOLO JSON con el esquema indicado.
- Un producto por cada envase o etiqueta de precio distinto (máximo 2).
- price: precio final en la percha, como número (sin símbolo de moneda).
- quantity + unit: contenido neto o rendimiento. Convierte kg→g y L→ml.
  Si la etiqueta indica usos/lavadas (ej. "rinde 35 lavadas"), usa unit "usos".
  Para comparar dos productos, ambos deben usar la MISMA unidad.
- is_fake_offer_suspect: true si hay un cartel de oferta pero el contenido parece reducido
  o el precio por unidad no mejora frente a la presentación regular.
- ai_notes: breve explicación en español; indica si algún dato es ilegible o estimado.
NO calcules precios unitarios ni porcentajes: eso lo hace la app.`

/** JSON Schema derivado del contrato Zod, sin metadatos que la API no necesita. */
function buildResponseJsonSchema(): Record<string, unknown> {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(aiScanResponseSchema) as Record<string, unknown>
  return schema
}

const scanBody = z.object({
  images: z.array(z.object({
    base64: z.base64().min(4).max(2_000_000),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  })).min(1).max(2),
})
const bodyLimit = 4_010_000

function json(response: ServerResponse, status: number, data: object) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(data))
}

function isLocal(request: IncomingMessage) {
  const address = request.socket.remoteAddress
  if (address !== '127.0.0.1' && address !== '::1' && address !== '::ffff:127.0.0.1') return false
  const host = request.headers.host ?? ''
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)) return false
  return !request.headers.origin || request.headers.origin === `http://${host}`
}

/** Endpoint local de Vite. La clave y los errores del proveedor quedan en el servidor. */
export function createGeminiHandler(apiKey: string, model: string) {
  const client = apiKey ? new GoogleGenAI({ apiKey }) : null
  return async (request: IncomingMessage, response: ServerResponse) => {
    if (!isLocal(request)) return json(response, 403, { error: 'Acceso local requerido.' })
    if (request.method !== 'POST') return json(response, 405, { error: 'Usa POST.' })
    if (!client) return json(response, 503, { error: 'Gemini no está configurado.' })
    if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
      return json(response, 415, { error: 'Se requiere JSON.' })
    }

    const chunks: Buffer[] = []
    let size = 0
    try {
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        const bytes = Buffer.from(chunk)
        size += bytes.length
        if (size > bodyLimit) {
          request.resume()
          return json(response, 413, { error: 'Las fotos son demasiado grandes.' })
        }
        chunks.push(bytes)
      }
    } catch {
      if (!response.destroyed) json(response, 400, { error: 'No se pudo leer la solicitud.' })
      return
    }

    let body: unknown
    try {
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      return json(response, 400, { error: 'JSON inválido.' })
    }
    const parsed = scanBody.safeParse(body)
    if (!parsed.success) return json(response, 400, { error: 'Envía una o dos imágenes válidas.' })

    const cancel = new AbortController()
    response.once('close', () => cancel.abort())
    try {
      const result = await client.models.generateContent({
        model,
        contents: [{
          role: 'user',
          parts: [
            { text: PROMPT },
            ...parsed.data.images.map(({ base64, mimeType }) => ({ inlineData: { data: base64, mimeType } })),
          ],
        }],
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: buildResponseJsonSchema(),
          temperature: 0,
          abortSignal: AbortSignal.any([cancel.signal, AbortSignal.timeout(30_000)]),
        },
      })
      if (!response.destroyed) json(response, 200, { text: result.text ?? '' })
    } catch (error) {
      if (response.destroyed) return
      const providerStatus = typeof error === 'object' && error !== null && 'status' in error
        ? Number(error.status)
        : 0
      const status = [401, 403, 429].includes(providerStatus) ? providerStatus : 502
      json(response, status, { error: 'Gemini no pudo procesar las imágenes.' })
    }
  }
}
