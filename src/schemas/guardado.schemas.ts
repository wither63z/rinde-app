import { z } from 'zod'
import type { PriceAlert, Scan } from '../types/repositorio'
import { ALERT_STATUSES, ALERT_TYPES, categorySchema, unitSchema } from './rinde.schemas'

/**
 * Lo mínimo que necesitan las pantallas para mostrar un registro ya guardado en el teléfono. Es más flexible
 * que los esquemas de los formularios: un registro antiguo no se pierde porque hoy se pida algo más.
 */
const productoGuardado = z.looseObject({
  product_name: z.string(),
  price: z.number().finite(),
  quantity: z.number().finite(),
  unit: unitSchema,
  // Contenido de un envase; si falta o no es válido, no se sabe (registros anteriores).
  package_quantity: z.number().finite().positive().optional().catch(undefined),
})

export const escaneoGuardadoSchema = z.looseObject({
  id: z.string().min(1),
  created_at: z.string(),
  product_a: productoGuardado,
  product_b: productoGuardado,
  unit: unitSchema,
  winner: z.enum(['A', 'B', 'empate']),
  savings_percent: z.number().finite(),
  source: z.enum(['manual', 'ia', 'offline']).catch('manual'),
  // Una categoría retirada cuenta como «otro» en el ranking.
  category: categorySchema.optional().catch('otro'),
}) satisfies z.ZodType<Scan>

export const alertaGuardadaSchema = z.looseObject({
  id: z.string().min(1),
  created_at: z.string(),
  product_name: z.string(),
  description: z.string(),
  category: categorySchema.catch('otro'),
  alert_type: z.enum(ALERT_TYPES),
  status: z.enum(ALERT_STATUSES),
  verified_at: z.string().nullable().catch(null),
}) satisfies z.ZodType<PriceAlert>
