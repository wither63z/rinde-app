import { z } from 'zod'

export const CLAVE_DESCARTADAS = 'rinde:alertas_descartadas:v1'
const MAX_DESCARTADAS = 200
const descartadasSchema = z.array(z.string().min(1).max(80)).max(MAX_DESCARTADAS)

/** Entrada: nada · Proceso: lee y valida con Zod · Salida: ids de alertas que la persona marcó «Ya no es así». */
export function leerDescartadas(): string[] {
  try {
    const r = descartadasSchema.safeParse(JSON.parse(localStorage.getItem(CLAVE_DESCARTADAS) ?? '[]'))
    return r.success ? r.data : []
  } catch {
    return []
  }
}

/** Guarda la lista completa (las más recientes primero, máximo 200). */
export function guardarDescartadas(ids: readonly string[]): void {
  try {
    localStorage.setItem(CLAVE_DESCARTADAS, JSON.stringify([...new Set(ids)].slice(0, MAX_DESCARTADAS)))
  } catch {
    /* Sin almacenamiento: el descarte dura solo esta visita. */
  }
}
