import type { IncomingMessage, ServerResponse } from 'node:http'
import { GoogleGenAI } from '@google/genai'
import { MAX_BODY_BYTES, PROMPT, buildResponseJsonSchema, parseScanBody, providerStatusToHttp } from './scanContract.ts'

const bodyLimit = MAX_BODY_BYTES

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
    const parsed = parseScanBody(body)
    if (!parsed.ok) return json(response, 400, { error: parsed.error })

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
      const status = providerStatusToHttp(error)
      json(response, status, { error: 'Gemini no pudo procesar las imágenes.' })
    }
  }
}
