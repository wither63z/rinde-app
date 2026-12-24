import { diaEn } from '../../src/lib/fechaNoticia.ts'
import { boletinSchema, type Boletin } from '../../src/schemas/boletin.schemas.ts'

/** Resultado de Gemini con Google Search: texto JSON y las fuentes que de verdad consultó. */
export interface Investigacion {
  texto: string
  fuentes: readonly { titulo: string; uri: string }[]
}

export const PROMPT_BOLETIN = `Eres el editor del boletín de Rinde, una app para comparar precios en supermercados de Ecuador.
Usa Google Search para encontrar NOTICIAS REALES publicadas en los últimos 14 días sobre: precios de alimentos y productos de primera necesidad, canasta básica, inflación, IVA, combustibles que afecten precios, ofertas o controles de precios, y derechos del consumidor en Ecuador.
Reglas estrictas:
- Solo hechos que aparezcan en las fuentes encontradas. No inventes cifras, fechas ni medios. Si no encuentras suficientes, devuelve menos notas.
- De 3 a 5 notas, de medios distintos si es posible. Resumen neutral de hasta 260 caracteres en español, sin emojis, y una línea final de qué significa para quien compra.
- "fuente" es el dominio del medio tal como aparece en la búsqueda (por ejemplo, primicias.ec). "fecha" es la fecha de publicación en formato AAAA-MM-DD.
Responde SOLO con JSON, sin texto extra: {"notas":[{"id":"n1","tema":"precios|ahorro|consumo","titulo":"…","resumen":"…","fecha":"AAAA-MM-DD","fuente":"dominio"}]}`

const MAX_EDAD_DIAS = 30
const dominio = (t: string) => t.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] ?? ''

/** Extrae el primer objeto JSON del texto (Gemini con búsqueda no admite esquema de respuesta). */
function jsonDe(texto: string): unknown {
  const a = texto.indexOf('{')
  const b = texto.lastIndexOf('}')
  if (a < 0 || b <= a) return null
  try { return JSON.parse(texto.slice(a, b + 1)) } catch { return null }
}

/**
 * Entrada: respuesta de Gemini con sus fuentes y la hora actual
 * Proceso: descarta notas cuya fuente no está entre los resultados de búsqueda, sin fecha válida, con fecha futura en Ecuador o de hace más de 30 días;
 *          enlaza cada nota con la URL real de la búsqueda; valida todo con Zod
 * Salida: boletín de noticias verificables, o null si no queda ninguna
 */
export function validarNoticias(inv: Investigacion, ahora: Date): Boletin | null {
  const crudo = jsonDe(inv.texto)
  const notas = crudo && typeof crudo === 'object' && 'notas' in crudo && Array.isArray(crudo.notas) ? (crudo.notas as unknown[]) : []
  const limite = ahora.getTime() - MAX_EDAD_DIAS * 86_400_000
  const verificadas = notas.flatMap((n, i) => {
    if (!n || typeof n !== 'object') return []
    const { titulo, resumen, tema, fecha, fuente } = n as Record<string, unknown>
    if (typeof fuente !== 'string' || typeof fecha !== 'string') return []
    const t = Date.parse(`${fecha}T12:00:00Z`)
    if (!Number.isFinite(t) || t < limite || fecha > diaEn(ahora)) return []
    const medio = inv.fuentes.find((f) => dominio(f.titulo) === dominio(fuente) || dominio(f.titulo).endsWith(`.${dominio(fuente)}`))
    if (!medio) return []
    return [{ id: `n${i + 1}`, titulo, resumen, tema, fecha, fuente: { nombre: dominio(fuente), url: medio.uri } }]
  })
  const r = boletinSchema.safeParse({ generado: ahora.toISOString(), origen: 'ia', notas: verificadas.slice(0, 5) })
  return r.success ? r.data : null
}
