import { filtrarConsulta } from '../lib/filtroGuia'
import { FUERA_DE_TEMA, respuestaGuiaSchema, type RespuestaGuia } from '../schemas/guia.schemas'
import { configuracionPublica } from './configPublica'
import { tokenSesion } from './tokenSesion'
import { fetchRinde } from './transporte'
import { anotarCuota } from './cuotaIa'

export type ResultadoGuia = { ok: true; datos: RespuestaGuia } | { ok: false; mensaje: string; requiereSesion?: boolean }

const urlGuia = () => configuracionPublica.geminiEndpoint.replace(/\/scan\/?$/, '/guia')

/**
 * Entrada: consulta libre · Proceso: filtro local (≤180, sin código ni inyección) → POST con token de Clerk → Zod
 * Salida: respuesta de Rindi o un mensaje claro; nunca muestra texto sin validar
 */
export async function preguntarRindi(mensaje: string, signal?: AbortSignal): Promise<ResultadoGuia> {
  const f = filtrarConsulta(mensaje)
  if (!f.ok) return f.motivo === 'largo' ? { ok: false, mensaje: 'Escribe hasta 180 caracteres.' } : { ok: true, datos: { respuesta: FUERA_DE_TEMA, destino: null } }
  if (!configuracionPublica.geminiEndpoint) return { ok: false, mensaje: 'La consulta libre necesita la IA activa. Usa las preguntas rápidas.' }
  try {
    const token = await tokenSesion()
    const r = await fetchRinde(urlGuia(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ mensaje: f.texto }),
      signal,
    })
    anotarCuota(r, token)
    if (r.status === 401) return { ok: false, mensaje: 'Inicia sesión en Cuenta para preguntarle a Rindi.', requiereSesion: true }
    if (r.status === 429) return { ok: false, mensaje: 'Llegaste al límite de consultas por hora. Prueba con las preguntas rápidas.' }
    if (!r.ok) return { ok: false, mensaje: 'Rindi no pudo responder ahora. Prueba con las preguntas rápidas.' }
    const datos = respuestaGuiaSchema.safeParse(await r.json())
    return datos.success ? { ok: true, datos: datos.data } : { ok: false, mensaje: 'Rindi devolvió una respuesta no válida.' }
  } catch {
    return { ok: false, mensaje: 'Sin conexión. Las preguntas rápidas funcionan sin internet.' }
  }
}
