import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { aiScanResponseSchema, type AiScanResponse } from '../schemas/rinde.schemas'
import { calculateRealCost, type ComparisonError, type ComparisonResult } from '../lib/calculateRealCost'

/**
 * Envía 1 o 2 fotos a Gemini, valida el JSON con Zod y calcula el veredicto en TypeScript.
 *
 * Seguridad: con VITE_GEMINI_API_KEY la clave viaja en el bundle del cliente. Sirve para
 * desarrollo y demo; antes de publicar, mover esta llamada a un Worker/Edge Function.
 */

const MODEL = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? 'gemini-2.5-flash'

export interface ScanImage {
  /** Base64 sin el prefijo `data:...;base64,`. */
  base64: string
  mimeType: string
}

export type ScanOutcome =
  | { status: 'ok'; extraction: AiScanResponse; comparison: ComparisonResult | ComparisonError | null }
  | { status: 'invalid_ai_output'; issues: string[]; raw: string }
  | { status: 'error'; message: string }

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

let client: GoogleGenAI | null = null
function getClient(): GoogleGenAI | null {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
  if (!apiKey) return null
  client ??= new GoogleGenAI({ apiKey })
  return client
}

export const isGeminiConfigured = () => Boolean(import.meta.env.VITE_GEMINI_API_KEY)

export async function scanProducts(images: ScanImage[], signal?: AbortSignal): Promise<ScanOutcome> {
  if (images.length < 1 || images.length > 2) {
    return { status: 'error', message: 'Envía 1 o 2 imágenes' }
  }
  const ai = getClient()
  if (!ai) return { status: 'error', message: 'Falta VITE_GEMINI_API_KEY' }

  let raw = ''
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: PROMPT },
            ...images.map((img) => ({ inlineData: { data: img.base64, mimeType: img.mimeType } })),
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: buildResponseJsonSchema(),
        temperature: 0,
        abortSignal: signal,
      },
    })
    raw = response.text ?? ''
  } catch (err) {
    return { status: 'error', message: mensajeDeError(err) }
  }

  return parseAiOutput(raw)
}

/** Separado para poder probarlo sin red. */
export function parseAiOutput(raw: string): ScanOutcome {
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return { status: 'invalid_ai_output', issues: ['La respuesta no es JSON válido'], raw }
  }

  const parsed = aiScanResponseSchema.safeParse(json)
  if (!parsed.success) {
    return {
      status: 'invalid_ai_output',
      issues: parsed.error.issues.map((i) => `${i.path.join('.') || '(raíz)'}: ${i.message}`),
      raw,
    }
  }

  const [a, b] = parsed.data.products
  return {
    status: 'ok',
    extraction: parsed.data,
    comparison: a && b ? calculateRealCost(a, b) : null,
  }
}

/** Convierte un File (input de cámara/galería) a ScanImage. */
export async function fileToScanImage(file: File): Promise<ScanImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(file)
  })
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  return { base64, mimeType: file.type || 'image/jpeg' }
}

/** Traduce fallos de la API a mensajes accionables, sin exponer detalles internos. */
export function mensajeDeError(err: unknown): string {
  const texto = err instanceof Error ? err.message : String(err)
  if (/abort/i.test(texto)) return 'Análisis cancelado'
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(texto)) return 'Se agotó el cupo gratuito de la IA. Prueba en un minuto o usa el ajuste manual.'
  if (/API key|401|403|PERMISSION_DENIED/i.test(texto)) return 'La clave de Gemini no es válida o no tiene permiso.'
  if (/fetch|network/i.test(texto)) return 'Sin conexión con la IA. Usa el ajuste manual o un caso de demostración.'
  return 'La IA no pudo leer las fotos. Intenta con más luz o usa el ajuste manual.'
}
