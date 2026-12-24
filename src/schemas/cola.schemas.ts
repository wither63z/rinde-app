import { z } from 'zod'
import { categorySchema, priceAlertSchema, productoCompraSchema, unitSchema } from './rinde.schemas'

/** Opcional: lo guardado por una versión anterior no lo tiene. */
const idEnvio = z.uuid().optional()

/** Duelo pendiente de subir: mismo contenido que NewScan (src/types/repositorio.ts). */
export const nuevoEscaneoSchema = z.object({
  id: idEnvio,
  product_a: productoCompraSchema,
  product_b: productoCompraSchema,
  unit: unitSchema,
  winner: z.enum(['A', 'B', 'empate']),
  savings_percent: z.number(),
  source: z.enum(['manual', 'ia', 'offline']),
  category: categorySchema.optional(),
  photo_paths: z.array(z.string()).optional(),
})

const base = {
  id: z.string().min(1),
  creado: z.string().min(1),
  /** Cuenta que lo guardó. Sin dueño (invitado o versión anterior) se conserva, pero no se sube a ninguna cuenta. */
  dueno: z.string().min(1).nullish(),
}

/** Cada elemento de la cola rinde:cola:v1: un duelo o un reporte creado sin red. */
export const itemColaSchema = z.discriminatedUnion('tipo', [
  z.object({ ...base, tipo: z.literal('escaneo'), datos: nuevoEscaneoSchema }),
  z.object({ ...base, tipo: z.literal('alerta'), datos: priceAlertSchema.safeExtend({ id: idEnvio }) }),
])

export const colaSchema = z.array(itemColaSchema)
export type ItemCola = z.infer<typeof itemColaSchema>
export type TipoCola = ItemCola['tipo']
