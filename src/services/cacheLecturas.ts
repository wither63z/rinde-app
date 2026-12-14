import { aiScanResponseSchema, type AiScanResponse } from '../schemas/rinde.schemas'

/** Lecturas recientes de la IA por huella de foto (rinde:lecturas:v1). */
export const CLAVE_LECTURAS = 'rinde:lecturas:v1'
const MAX_ENTRADAS = 20
const VIGENCIA_MS = 24 * 60 * 60 * 1000

interface Entrada { huella: string; fecha: number; lectura: AiScanResponse }

function leerTodas(): Entrada[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const crudo: unknown = JSON.parse(localStorage.getItem(CLAVE_LECTURAS) ?? '[]')
    if (!Array.isArray(crudo)) return []
    return crudo.flatMap((e: unknown) => {
      if (!e || typeof e !== 'object') return []
      const { huella, fecha, lectura } = e as Record<string, unknown>
      const ok = aiScanResponseSchema.safeParse(lectura)
      return typeof huella === 'string' && typeof fecha === 'number' && ok.success ? [{ huella, fecha, lectura: ok.data }] : []
    })
  } catch {
    return []
  }
}

/** Entrada: huella de las fotos · Salida: lectura validada de las últimas 24 h, o null. No gasta cupo ni red. */
export function lecturaEnCache(huella: string, ahora = Date.now()): AiScanResponse | null {
  const e = leerTodas().find((x) => x.huella === huella)
  return e && ahora - e.fecha <= VIGENCIA_MS ? e.lectura : null
}

/** Guarda la lectura validada; conserva las 20 más recientes y descarta las vencidas. */
export function guardarLectura(huella: string, lectura: AiScanResponse, ahora = Date.now()): void {
  if (typeof localStorage === 'undefined') return
  const resto = leerTodas().filter((x) => x.huella !== huella && ahora - x.fecha <= VIGENCIA_MS)
  const todas = [{ huella, fecha: ahora, lectura }, ...resto].slice(0, MAX_ENTRADAS)
  try {
    localStorage.setItem(CLAVE_LECTURAS, JSON.stringify(todas))
  } catch {
    // Almacenamiento lleno: la caché es opcional, la lectura ya se mostró.
  }
}
