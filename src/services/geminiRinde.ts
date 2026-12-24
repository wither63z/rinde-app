import { configuracionPublica } from './configPublica'
import { tokenSesion } from './tokenSesion'
import { fetchRinde } from './transporte'
import { CABECERA_CUOTA, anotarCuota } from './cuotaIa'
import { LECTURA_INCOMPLETA, SIN_IA, SIN_RED, leerCupo, mensajeHttp } from './mensajesLectura'
import { guardarLectura, lecturaEnCache } from './cacheLecturas'
import { anotarAhorroRed } from './registroSalud'
import { cabenEnPeticion, huellaFotos } from '../lib/hashImagen'
import { aiScanResponseSchema, type AiScanResponse } from '../schemas/rinde.schemas'
import type { ScanImage } from '../types/imagen'
import { calculateRealCost, type ComparisonError, type ComparisonResult } from '../lib/calculateRealCost'

export type ScanOutcome =
  | { status: 'ok'; extraction: AiScanResponse; comparison: ComparisonResult | ComparisonError | null }
  | { status: 'invalid_ai_output'; issues: string[]; raw: string }
  | { status: 'error'; message: string; requiresSignIn?: boolean; reintentable?: boolean }

/** Producción: URL completa del Worker (worker/). Vacío = servidor local de Vite en desarrollo. */
const ENDPOINT_PRODUCCION = configuracionPublica.geminiEndpoint

export const isGeminiConfigured = () => (typeof __RINDE_GEMINI_ENABLED__ !== 'undefined' && __RINDE_GEMINI_ENABLED__) || ENDPOINT_PRODUCCION !== ''

/** El Worker exige la sesión (token de Clerk); el servidor local no la necesita. */
const tokenWorker = async () => (ENDPOINT_PRODUCCION ? tokenSesion() : null)

declare const __RINDE_GEMINI_ENABLED__: boolean

/** Envía las fotos al servidor de Rinde y valida el resultado antes de calcular. */
export async function scanProducts(images: ScanImage[], signal?: AbortSignal): Promise<ScanOutcome> {
  if (images.length < 1 || images.length > 2) {
    return { status: 'error', message: 'Envía 1 o 2 imágenes' }
  }
  if (!isGeminiConfigured()) return { status: 'error', message: SIN_IA }
  if (!cabenEnPeticion(images)) return { status: 'error', message: mensajeHttp(413, false, null).mensaje }
  // Misma foto en las últimas 24 h: se reutiliza la lectura sin red ni cupo.
  const huella = huellaFotos(images)
  const previa = lecturaEnCache(huella)
  if (previa) {
    anotarAhorroRed('lecturas')
    return resultadoDe(previa)
  }
  try {
    const token = await tokenWorker()
    const response = await fetchRinde(ENDPOINT_PRODUCCION || '/api/gemini/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ images }),
      signal,
    })
    anotarCuota(response, token)
    if (!response.ok) {
      const conSesion = Boolean(ENDPOINT_PRODUCCION)
      const { mensaje, reintentable } = mensajeHttp(response.status, conSesion, leerCupo(response.headers.get(CABECERA_CUOTA)))
      return { status: 'error', message: mensaje, requiresSignIn: response.status === 401 && conSesion, reintentable }
    }
    const data: unknown = await response.json()
    if (!data || typeof data !== 'object' || !('text' in data) || typeof data.text !== 'string') {
      return { status: 'error', message: LECTURA_INCOMPLETA, reintentable: true }
    }
    const outcome = parseAiOutput(data.text)
    if (outcome.status === 'ok') guardarLectura(huella, outcome.extraction)
    return outcome
  } catch {
    return {
      status: 'error',
      message: signal?.aborted ? 'Análisis cancelado' : SIN_RED,
      reintentable: !signal?.aborted,
    }
  }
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

  return resultadoDe(parsed.data)
}

/** Lectura validada → resultado con la comparación hecha en TypeScript (nunca por la IA). */
function resultadoDe(extraction: AiScanResponse): ScanOutcome {
  const [a, b] = extraction.products
  return { status: 'ok', extraction, comparison: a && b ? calculateRealCost(a, b) : null }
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
  if (err === 401 && ENDPOINT_PRODUCCION) return 'Inicia sesión para usar la lectura con IA, o usa el ajuste manual.'
  if (err === 400) return 'La foto no es una imagen válida (JPEG, PNG o WebP). Vuelve a tomarla o usa el ajuste manual.'
  if (err === 413) return 'Las fotos son demasiado grandes. Vuelve a tomarlas.'
  const texto = err instanceof Error ? err.message : String(err)
  if (/abort/i.test(texto)) return 'Análisis cancelado'
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(texto)) return 'Se agotó el cupo gratuito de la IA. Prueba en un minuto o usa el ajuste manual.'
  if (/^50[234]$/.test(texto)) return 'El servicio de lectura no responde ahora. Tus fotos siguen aquí: reintenta o usa el ajuste manual.'
  if (/API key|401|403|PERMISSION_DENIED/i.test(texto)) return 'La clave de Gemini no es válida o no tiene permiso.'
  if (/fetch|network/i.test(texto)) return 'Sin conexión con la IA. Usa el ajuste manual o un caso de demostración.'
  return 'La IA no pudo leer las fotos. Intenta con más luz o usa el ajuste manual.'
}
