import { z } from 'zod'

/** Tipo de local donde se compra (contexto ecuatoriano). */
export const TIPOS_LOCAL = ['supermercado', 'descuento', 'mercado', 'tienda_barrio'] as const
export type TipoLocal = (typeof TIPOS_LOCAL)[number]

/** Condición de pago del local, opcional. */
export const MARCAS_PAGO = ['solo_efectivo', 'requiere_afiliacion'] as const
export type MarcaPago = (typeof MARCAS_PAGO)[number]

/** Sugerencias de ciudad (texto libre: el usuario puede escribir otra). */
export const CIUDADES_SUGERIDAS = ['Azogues', 'Cuenca', 'Quito', 'Guayaquil', 'Loja', 'Ambato', 'Manta'] as const

export const itemListaSchema = z.object({
  id: z.string().min(1).max(64),
  nombre: z.string().trim().min(1, 'Escribe el producto').max(120),
  /** Lo que pagas por este ítem, en USD. */
  precio: z.number().finite().nonnegative(),
  /** Lo que ahorras frente a la opción descartada (0 si no hubo duelo). */
  ahorro: z.number().finite().nonnegative(),
  ciudad: z.string().trim().max(60).optional(),
  local: z.enum(TIPOS_LOCAL).optional(),
  marca: z.enum(MARCAS_PAGO).optional(),
  /** Presente = comprado (lo que se pagó en caja); ausente = pendiente. Opcional: las listas antiguas siguen válidas. */
  pagado: z.number().finite().nonnegative().optional(),
})
/** Para leer listas de otra versión: una etiqueta desconocida se quita, el producto se conserva. */
export const itemRescatableSchema = itemListaSchema.extend({
  ahorro: itemListaSchema.shape.ahorro.catch(0),
  ciudad: itemListaSchema.shape.ciudad.catch(undefined),
  local: itemListaSchema.shape.local.catch(undefined),
  marca: itemListaSchema.shape.marca.catch(undefined),
  pagado: itemListaSchema.shape.pagado.catch(undefined),
})
export type ItemLista = z.infer<typeof itemListaSchema>
export type NuevoItem = Omit<ItemLista, 'id'>

export const LIMITE_ITEMS_LISTA = 200

export const listaCompraSchema = z.object({
  version: z.literal(1),
  /** Tope de presupuesto en USD (0 = sin tope). */
  presupuesto: z.number().finite().nonnegative(),
  items: z.array(itemListaSchema).max(LIMITE_ITEMS_LISTA),
})
export type ListaCompra = z.infer<typeof listaCompraSchema>
