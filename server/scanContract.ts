import { z } from 'zod'
import { aiScanResponseSchema } from '../src/schemas/rinde.schemas.ts'

/**
 * Contrato compartido por el servidor local de Vite (server/gemini.ts) y el Worker de producción
 * (worker/). Sin dependencias de Node ni de Cloudflare para que ambos lo importen.
 */

export const PROMPT = `Eres un lector de etiquetas de supermercado.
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
export function buildResponseJsonSchema(): Record<string, unknown> {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(aiScanResponseSchema) as Record<string, unknown>
  return schema
}

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number]

/** ~1,5 MB por foto decodificada; el cliente ya envía JPEG de ≤1024 px (~100–250 KB). */
export const MAX_BASE64_CHARS = 2_000_000
export const MAX_BODY_BYTES = 4_010_000

export const scanBodySchema = z.object({
  images: z
    .array(
      z.object({
        base64: z.base64().min(4).max(MAX_BASE64_CHARS),
        mimeType: z.enum(IMAGE_MIME_TYPES),
      }),
    )
    .min(1)
    .max(2),
})
export type ScanBody = z.infer<typeof scanBodySchema>

/**
 * Entrada: primeros bytes de la imagen en base64 · Proceso: compara la firma real del archivo
 * Salida: el tipo detectado, o null si no es JPEG/PNG/WebP (no confiar en el mimeType declarado)
 */
export function sniffImageType(base64: string): ImageMimeType | null {
  let head: string
  try {
    head = atob(base64.slice(0, 24))
  } catch {
    return null
  }
  const b = (i: number) => head.charCodeAt(i)
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return 'image/jpeg'
  if (head.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png'
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'image/webp'
  return null
}

/** Valida el cuerpo y que cada foto sea realmente del tipo que declara. */
export function parseScanBody(body: unknown): { ok: true; data: ScanBody } | { ok: false; error: string } {
  const parsed = scanBodySchema.safeParse(body)
  if (!parsed.success) return { ok: false, error: 'Envía una o dos imágenes válidas.' }
  for (const img of parsed.data.images) {
    if (sniffImageType(img.base64) !== img.mimeType) {
      return { ok: false, error: 'El archivo no es una imagen JPEG, PNG o WebP válida.' }
    }
  }
  return { ok: true, data: parsed.data }
}

/** Traduce el estado del proveedor a uno seguro para el cliente (sin detalles internos). */
export function providerStatusToHttp(error: unknown): 401 | 403 | 429 | 502 {
  const status = typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0
  return status === 401 || status === 403 || status === 429 ? status : 502
}
