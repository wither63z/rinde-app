import type { Category, PriceAlertInput, ProductoCompra, Unit } from '../schemas/rinde.schemas'

/**
 * Contrato de datos de Rinde (contract-first). Los adapters mock y Supabase lo implementan;
 * la UI solo depende de esta interfaz. Las operaciones aún no construidas existen como stubs
 * para no romper el contrato cuando lleguen.
 */

/** Resultado de una comparación: lo decide src/lib/evaluarDuelo.ts, nunca la IA. */
export type Winner = 'A' | 'B' | 'empate'
export type ScanSource = 'manual' | 'ia' | 'offline'
export type AlertStatus = 'pendiente' | 'verificado'

export interface NewScan {
  /** UUID que pone la app antes de enviar: repetir el envío con el mismo id no crea otra comparación. */
  id?: string
  /** Cuenta que lo guardó (null = invitado). La base rechaza el envío si lo firma otra persona. */
  dueno?: string | null
  /** Una compra con su promoción (precio y cantidad totales) y, si se conoce, el contenido de un envase. */
  product_a: ProductoCompra
  product_b: ProductoCompra
  unit: Unit
  winner: Winner
  savings_percent: number
  source: ScanSource
  /** Para el ranking del Radar. Si falta, cuenta como 'otro'. */
  category?: Category
  photo_paths?: string[]
}

export interface Scan extends NewScan {
  id: string
  created_at: string
}

/** Reporte por enviar; `id` y `dueno` cumplen lo mismo que en NewScan. */
export type NewAlert = PriceAlertInput & Pick<NewScan, 'id' | 'dueno'>

export interface PriceAlert extends PriceAlertInput {
  id: string
  status: AlertStatus
  created_at: string
  verified_at: string | null
}

export interface AlertFilters {
  status?: AlertStatus
  category?: PriceAlertInput['category']
  /** Texto libre; se compara sin tildes. */
  query?: string
}

export interface RepositorioRinde {
  readonly nombre: 'mock' | 'supabase'
  /** Repetirlo con el mismo `id` devuelve la comparación ya guardada. */
  guardarEscaneo(scan: NewScan): Promise<Scan>
  listarEscaneos(): Promise<Scan[]>
  /** Borra una comparación propia (RLS lo impone en Supabase). Rechaza si no existe, es ajena o no hay red. */
  eliminarEscaneo(id: string): Promise<void>
  reportarAlerta(alerta: NewAlert): Promise<PriceAlert>
  listarAlertas(filtros?: AlertFilters): Promise<PriceAlert[]>
  /** Retira un reporte propio que sigue pendiente. Rechaza si no existe, es ajeno, ya se verificó o no hay red. */
  eliminarAlertaPropia(id: string): Promise<void>
  /** Solo inspectores (RLS lo impone en Supabase). */
  verificarAlerta(id: string): Promise<PriceAlert>
  /** Prepara la foto (≤ 800 px, JPEG, sin EXIF), la sube y devuelve su ruta para `photo_paths`. Rechaza sin sesión o sin red. */
  subirFotoEtiqueta(foto: Blob): Promise<string>
}

export class NoImplementadoError extends Error {
  constructor(operacion: string) {
    super(`Operación no implementada todavía: ${operacion}`)
    this.name = 'NoImplementadoError'
  }
}
