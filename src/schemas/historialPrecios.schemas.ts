import { z } from 'zod'
import { unitSchema } from './rinde.schemas'

export const MAX_PRODUCTOS_HISTORIAL = 300
export const MAX_PUNTOS_HISTORIAL = 12

const positivo = z.number().finite().positive()

/** Un precio visto un día. El local y la ciudad son opcionales: un duelo guardado no los pregunta. */
export const puntoPrecioSchema = z.object({
  /** Dólares por g, ml, unidad o uso. */
  precioUnitario: positivo,
  precio: positivo,
  cantidad: positivo,
  local: z.string().trim().min(1).max(120).optional(),
  ciudad: z.string().trim().min(1).max(80).optional(),
  fecha: z.iso.datetime(),
})
export type PuntoPrecio = z.infer<typeof puntoPrecioSchema>

/** Historial de un producto en este dispositivo (rinde:precios_historia:v1). Los puntos van del más antiguo al más nuevo. */
export const historialProductoSchema = z.object({
  nombreNormalizado: z.string().min(1).max(120),
  nombre: z.string().trim().min(1).max(120),
  unidad: unitSchema,
  puntos: z.array(puntoPrecioSchema).min(1).max(MAX_PUNTOS_HISTORIAL),
})
export type HistorialProducto = z.infer<typeof historialProductoSchema>
