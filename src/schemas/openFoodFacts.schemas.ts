import { z } from 'zod'

/** Campos pedidos a Open Food Facts (api/v2/product). Nunca se lee ni se pide precio. */
export const CAMPOS_OFF = 'product_name,product_name_es,brands,quantity,product_quantity,product_quantity_unit'

const texto = z.string().trim().max(200).optional().catch(undefined)

export const productoOffSchema = z.object({
  product_name: texto,
  product_name_es: texto,
  brands: texto,
  quantity: texto,
  product_quantity: z.union([z.number(), z.string()]).optional().catch(undefined),
  product_quantity_unit: texto,
})

export const respuestaOffSchema = z.object({
  status: z.union([z.literal(0), z.literal(1)]),
  product: productoOffSchema.optional(),
})
export type ProductoOff = z.infer<typeof productoOffSchema>

/** Lo único que Rinde usa: nombre y cantidad neta en unidades base. Sin precio. */
export const fichaOffSchema = z.object({
  nombre: z.string().min(1).max(120),
  cantidad: z.number().finite().positive(),
  unidad: z.enum(['g', 'ml', 'unidades']),
})
export type FichaOff = z.infer<typeof fichaOffSchema>

/** Ficha guardada en el dispositivo (rinde:off:v1). `fecha` en milisegundos. */
export const fichaOffGuardadaSchema = z.object({
  codigo: z.string().regex(/^\d{8,14}$/),
  fecha: z.number().finite().nonnegative(),
  ficha: fichaOffSchema,
})
export type FichaOffGuardada = z.infer<typeof fichaOffGuardadaSchema>
