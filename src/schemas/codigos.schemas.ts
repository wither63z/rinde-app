import { z } from 'zod'
import { unitSchema } from './rinde.schemas'

/** EAN-8, UPC-A (12), EAN-13 o GTIN-14: solo dígitos. */
export const codigoBarrasSchema = z.string().regex(/^(\d{8}|\d{12}|\d{13}|\d{14})$/, { error: 'El código tiene 8, 12, 13 o 14 dígitos' })

/** Asociación guardada en este dispositivo (rinde:codigos:v1). */
export const registroCodigoSchema = z.object({
  codigo: codigoBarrasSchema,
  nombreNormalizado: z.string().min(1).max(120),
  nombre: z.string().trim().min(1).max(120),
  ultimoPrecio: z.number().finite().positive(),
  cantidad: z.number().finite().positive(),
  unidad: unitSchema,
  fecha: z.iso.datetime(),
})
export type RegistroCodigo = z.infer<typeof registroCodigoSchema>
