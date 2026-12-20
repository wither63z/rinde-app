import { z } from 'zod'
import type { PriceAlert } from '../../types/repositorio'

/** Reportes que esta persona envió desde este dispositivo (rinde:mis-reportes:v1), para consultar su estado después. */
export const CLAVE_MIS_REPORTES = 'rinde:mis-reportes:v1'
export const MAXIMO_MIS_REPORTES = 20

const reporteSchema = z.object({
  id: z.string(), product_name: z.string(), created_at: z.string(),
  status: z.enum(['pendiente', 'verificado']).catch('pendiente'),
})
export type MiReporte = z.infer<typeof reporteSchema>

/** Entrada: nada · Salida: reportes guardados válidos; si el almacenamiento falla o está dañado, lista vacía. */
export function leerMisReportes(): MiReporte[] {
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE_MIS_REPORTES) ?? '[]') as unknown
    const lista = z.array(z.unknown()).catch([]).parse(crudo)
    return lista.flatMap((r) => { const ok = reporteSchema.safeParse(r); return ok.success ? [ok.data] : [] })
  } catch {
    return []
  }
}

/** Entrada: reporte recién enviado · Proceso: lo pone primero y recorta a 20 · Salida: la lista nueva. */
export function guardarMiReporte(alerta: Pick<PriceAlert, 'id' | 'product_name' | 'created_at' | 'status'>): MiReporte[] {
  const nuevo: MiReporte = { id: alerta.id, product_name: alerta.product_name, created_at: alerta.created_at, status: alerta.status }
  const lista = [nuevo, ...leerMisReportes().filter((r) => r.id !== alerta.id)].slice(0, MAXIMO_MIS_REPORTES)
  try {
    localStorage.setItem(CLAVE_MIS_REPORTES, JSON.stringify(lista))
  } catch {
    // Sin almacenamiento (modo privado): se ve solo en esta visita.
  }
  return lista
}

/** Entrada: reportes propios y alertas visibles del muro · Salida: cada propio con el estado más reciente conocido. */
export function conEstadoActual(propios: readonly MiReporte[], visibles: readonly PriceAlert[] | null): MiReporte[] {
  return propios.map((r) => {
    const publicado = visibles?.find((a) => a.id === r.id)
    return publicado ? { ...r, status: publicado.status } : r
  })
}
