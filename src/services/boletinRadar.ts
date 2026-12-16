import { BOLETIN_LOCAL } from '../data/boletinLocal'
import { boletinSchema, type Boletin } from '../schemas/boletin.schemas'
import { configuracionPublica } from './configPublica'
import { fetchRinde } from './transporte'

/** Mismo Worker que la lectura de etiquetas: /api/gemini/scan → /api/gemini/boletin. */
function urlBoletin(): string | null {
  const scan = configuracionPublica.geminiEndpoint
  if (!scan) return null
  return scan.replace(/\/scan\/?$/, '/boletin')
}

/**
 * Entrada: nada (opcionalmente una señal para cancelar)
 * Proceso: GET al Worker (cacheado allí) y safeParse con Zod
 * Salida: boletín de la IA, o el respaldo local si no hay red, endpoint o la respuesta no es válida
 */
export async function obtenerBoletin(signal?: AbortSignal): Promise<Boletin> {
  const url = urlBoletin()
  if (!url) return BOLETIN_LOCAL
  try {
    const r = await fetchRinde(url, { method: 'GET', signal })
    if (!r.ok) return BOLETIN_LOCAL
    const datos = boletinSchema.safeParse(await r.json())
    return datos.success && datos.data.origen !== 'local' ? datos.data : BOLETIN_LOCAL
  } catch {
    return BOLETIN_LOCAL
  }
}
