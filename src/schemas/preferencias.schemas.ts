import { z } from 'zod'
import { TIPOS_LOCAL } from './listaCompra.schemas'

export const APARIENCIAS = ['claro', 'oscuro', 'sistema'] as const
export type Apariencia = (typeof APARIENCIAS)[number]
export const UNIDADES_PESO = ['metrico', 'local'] as const
export type UnidadPeso = (typeof UNIDADES_PESO)[number]

/** Preferencias guardadas solo en este dispositivo (clave rinde:preferencias:v1). */
export const preferenciasSchema = z.object({
  version: z.literal(1),
  apariencia: z.enum(APARIENCIAS),
  textoGrande: z.boolean(),
  ciudad: z.string().trim().max(60),
  local: z.enum(TIPOS_LOCAL).nullable(),
  /** Impuesto por defecto: 0 % o 15 % (IVA de Ecuador). */
  iva: z.union([z.literal(0), z.literal(15)]),
  ivaIncluido: z.boolean(),
  unidadPeso: z.enum(UNIDADES_PESO),
  /** Tope semanal en USD (0 = sin tope). */
  presupuestoSemanal: z.number().finite().nonnegative().max(100000),
  globoRadar: z.boolean(),
  ahorroDatos: z.boolean(),
  /** Vibración corta al tocar botones. Las preferencias antiguas sin el campo quedan activadas. */
  vibracion: z.boolean().default(true),
  /** Rindi como pestaña de la barra (true) o botón flotante (false, por defecto). */
  rindiEnBarra: z.boolean().default(false),
})
export type Preferencias = z.infer<typeof preferenciasSchema>

export const PREFERENCIAS_INICIALES: Preferencias = {
  version: 1, apariencia: 'sistema', textoGrande: false, ciudad: '', local: null, iva: 15, ivaIncluido: true,
  unidadPeso: 'metrico', presupuestoSemanal: 0, globoRadar: true, ahorroDatos: false, vibracion: true, rindiEnBarra: false,
}
