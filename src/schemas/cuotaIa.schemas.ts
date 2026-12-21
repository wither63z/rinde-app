import { z } from 'zod'

/** Último cupo de IA que informó el Worker (rinde:cuota:v1). */
export const cuotaIaSchema = z.object({
  restantes: z.number().int().min(0).max(1000),
  /** Id de la sesión que lo recibió: el cupo de una persona no se muestra a otra. */
  usuario: z.string().min(1).max(200),
  /** Momento de la lectura, en milisegundos. */
  leidoEn: z.number().int().nonnegative(),
})
export type CuotaIa = z.infer<typeof cuotaIaSchema>
