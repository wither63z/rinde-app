import { z } from 'zod'

/** Secciones a las que Rindi puede llevar con un toque. */
export const DESTINOS_GUIA = ['escaner', 'manual', 'radar', 'cuenta'] as const
export type DestinoGuia = (typeof DESTINOS_GUIA)[number]

export const MAX_CONSULTA = 180
export const FUERA_DE_TEMA = 'Solo puedo ayudarte con dudas sobre cómo usar Rinde y comparar precios en tus compras.'

/** Lo que el cliente envía a POST /api/gemini/guia. */
export const consultaGuiaSchema = z.object({ mensaje: z.string().trim().min(2).max(MAX_CONSULTA) })
export type ConsultaGuia = z.infer<typeof consultaGuiaSchema>

/** Lo único que Rindi puede devolver: texto corto y, si aplica, una sección de la app. */
export const respuestaGuiaSchema = z.object({
  respuesta: z.string().trim().min(1).max(600),
  destino: z.enum(DESTINOS_GUIA).nullable(),
})
export type RespuestaGuia = z.infer<typeof respuestaGuiaSchema>
