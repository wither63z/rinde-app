import { z } from 'zod'
import { UNITS } from '../schemas/rinde.schemas'

/** Lo escrito en Manual, para no perderlo si se cierra la app en el pasillo (rinde:borrador_manual:v1). */
export const CLAVE_BORRADOR = 'rinde:borrador_manual:v1'

const numero = z.number().finite().nonnegative().optional().catch(undefined)
const lado = z.object({
  product_name: z.string().max(120).optional().catch(undefined),
  price: numero, quantity: numero,
  unit: z.enum(UNITS).optional().catch(undefined),
})
export const borradorSchema = z.object({ productA: lado, productB: lado })
export type Borrador = z.infer<typeof borradorSchema>

const vacio = (b: Borrador) => [b.productA, b.productB].every((p) => !p.product_name && p.price === undefined && p.quantity === undefined)

/** Entrada: nada · Salida: el borrador guardado y válido, o null. */
export function leerBorrador(): Borrador | null {
  try {
    const r = borradorSchema.safeParse(JSON.parse(localStorage.getItem(CLAVE_BORRADOR) ?? 'null'))
    return r.success && !vacio(r.data) ? r.data : null
  } catch {
    return null
  }
}

/** Entrada: valores actuales del formulario · Proceso: valida y guarda; si está vacío, lo borra. */
export function guardarBorrador(valores: unknown, ajustes?: { A: unknown; B: unknown }): void {
  const r = borradorSchema.safeParse(valores)
  try {
    if (!r.success || vacio(r.data)) localStorage.removeItem(CLAVE_BORRADOR)
    else localStorage.setItem(CLAVE_BORRADOR, JSON.stringify({ ...r.data, ...ajustes }))
  } catch { /* sin almacenamiento: el borrador es opcional */ }
}

export function borrarBorrador(): void {
  try { localStorage.removeItem(CLAVE_BORRADOR) } catch { /* opcional */ }
}
