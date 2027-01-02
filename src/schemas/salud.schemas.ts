import { z } from 'zod'

export const MAX_EVENTOS_SALUD = 30
export const MAX_MENSAJE_SALUD = 120

/** Un bloque o pestaña que falló al dibujarse y quedó aislado. */
export const eventoSaludSchema = z.object({
  bloque: z.string().min(1).max(60),
  mensaje: z.string().max(MAX_MENSAJE_SALUD),
  fecha: z.iso.datetime(),
})
export type EventoSalud = z.infer<typeof eventoSaludSchema>

const contador = z.number().int().nonnegative().catch(0)

/** Peticiones que no hicieron falta porque la respuesta ya estaba en el teléfono. */
export const ahorroRedSchema = z.object({ lecturas: contador, fichas: contador })
export type AhorroRed = z.infer<typeof ahorroRedSchema>
