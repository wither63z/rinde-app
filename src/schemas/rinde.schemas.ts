import { z } from 'zod'

/**
 * Contratos de datos de Rinde. Fuente única de verdad para:
 *  - formularios (React Hook Form + zodResolver)
 *  - salida JSON de Gemini (se valida con safeParse antes de calcular)
 *  - filas que se guardan en Supabase
 * Cualquier cambio aquí debe reflejarse en MASTER_SPEC_RINDE y en supabase/migrations.
 */

export const UNITS = ['g', 'ml', 'unidades', 'usos'] as const
export const unitSchema = z.enum(UNITS)
export type Unit = z.infer<typeof unitSchema>

export const CATEGORIES = ['limpieza', 'despensa', 'ferreteria', 'cuidado_personal', 'otro'] as const
export const categorySchema = z.enum(CATEGORIES)
export type Category = z.infer<typeof categorySchema>

const positiveNumber = (label: string) =>
  z
    .number({ error: `${label} debe ser un número` })
    .finite({ error: `${label} debe ser un número finito` })
    .positive({ error: `${label} debe ser mayor que 0` })

/** Producto tal como lo ingresa o corrige el usuario. */
export const productInputSchema = z.object({
  product_name: z.string().trim().min(1, { error: 'Escribe el nombre del producto' }).max(120),
  price: positiveNumber('El precio'),
  quantity: positiveNumber('La cantidad'),
  unit: unitSchema,
})
export type ProductInput = z.infer<typeof productInputSchema>

/**
 * Producto de un duelo guardado: precio y cantidad de UNA compra con su promoción (un 3×2 de 200 g son 600 g),
 * así el costo por unidad es el efectivo. `package_quantity` es el contenido de un envase en la misma unidad.
 * Los registros anteriores no lo tienen: entonces no se sabe y no se deduce de la cantidad total.
 */
export const productoCompraSchema = productInputSchema.extend({
  package_quantity: positiveNumber('El contenido de un envase').optional(),
})
export type ProductoCompra = z.infer<typeof productoCompraSchema>

/** Ajuste manual: Producto A vs Producto B. Solo se comparan unidades iguales. */
export const manualCompareSchema = z
  .object({
    productA: productInputSchema,
    productB: productInputSchema,
  })
  .refine((data) => data.productA.unit === data.productB.unit, {
    error: 'Ambos productos deben usar la misma unidad para compararlos',
    path: ['productB', 'unit'],
  })
export type ManualCompareInput = z.infer<typeof manualCompareSchema>

/** Lo que Gemini debe devolver por cada producto detectado en la foto. */
export const aiProductExtractionSchema = productInputSchema.extend({
  is_fake_offer_suspect: z.boolean(),
  ai_notes: z.string().max(500),
})
export type AiProductExtraction = z.infer<typeof aiProductExtractionSchema>

/** Respuesta completa de Gemini: 1 o 2 productos. */
export const aiScanResponseSchema = z.object({
  products: z.array(aiProductExtractionSchema).min(1).max(2),
})
export type AiScanResponse = z.infer<typeof aiScanResponseSchema>

/** Reporte comunitario: oferta real, oferta engañosa, trae menos o cobro irregular (migración 0009). */
export const ALERT_TYPES = ['oferta_real', 'oferta_falsa', 'reduflacion', 'cobro_irregular'] as const
export type AlertType = (typeof ALERT_TYPES)[number]
export const ALERT_STATUSES = ['pendiente', 'verificado'] as const

export const priceAlertSchema = z
  .object({
    product_name: z.string().trim().min(1, { error: 'Escribe el producto' }).max(120),
    store_name: z.string().trim().max(120).optional(),
    category: categorySchema,
    alert_type: z.enum(ALERT_TYPES),
    description: z
      .string()
      .trim()
      .min(10, { error: 'Describe el problema (mínimo 10 caracteres)' })
      .max(1000),
    price: positiveNumber('El precio').optional(),
    previous_quantity: positiveNumber('La cantidad anterior').optional(),
    current_quantity: positiveNumber('La cantidad actual').optional(),
    unit: unitSchema.optional(),
    photo_path: z.string().max(300).optional(),
  })
  .refine(
    (d) =>
      d.alert_type !== 'reduflacion' ||
      (d.previous_quantity !== undefined && d.current_quantity !== undefined && d.unit !== undefined),
    {
      error: 'Para reduflación indica cantidad anterior, cantidad actual y unidad',
      path: ['current_quantity'],
    },
  )
  .refine(
    (d) =>
      d.previous_quantity === undefined ||
      d.current_quantity === undefined ||
      d.current_quantity < d.previous_quantity ||
      d.alert_type !== 'reduflacion',
    { error: 'En reduflación la cantidad actual debe ser menor que la anterior', path: ['current_quantity'] },
  )
export type PriceAlertInput = z.infer<typeof priceAlertSchema>
