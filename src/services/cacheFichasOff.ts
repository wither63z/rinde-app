import { fichaOffGuardadaSchema, type FichaOff, type FichaOffGuardada } from '../schemas/openFoodFacts.schemas'

/** Fichas de Open Food Facts ya consultadas (rinde:off:v1): sirven sin señal dentro del supermercado. */
export const CLAVE_FICHAS_OFF = 'rinde:off:v1'
export const MAX_FICHAS_OFF = 200
export const VIGENCIA_OFF_MS = 30 * 24 * 60 * 60 * 1000

/** Una fecha futura (reloj cambiado) no cuenta como vigente: si no, la ficha no vencería nunca. */
const vigente = (e: FichaOffGuardada, ahora: number) => e.fecha <= ahora && ahora - e.fecha <= VIGENCIA_OFF_MS

/** Entrada: localStorage · Salida: fichas vigentes; las manipuladas se descartan una a una con Zod. */
function leerVigentes(ahora: number): FichaOffGuardada[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const crudo: unknown = JSON.parse(localStorage.getItem(CLAVE_FICHAS_OFF) ?? '[]')
    if (!Array.isArray(crudo)) return []
    return crudo.flatMap((e: unknown) => {
      const r = fichaOffGuardadaSchema.safeParse(e)
      return r.success && vigente(r.data, ahora) ? [r.data] : []
    })
  } catch {
    return []
  }
}

/** Entrada: código de barras · Salida: ficha guardada en los últimos 30 días, o null. Síncrona y sin red. */
export function fichaOffEnCache(codigo: string, ahora = Date.now()): FichaOff | null {
  return leerVigentes(ahora).find((e) => e.codigo === codigo)?.ficha ?? null
}

/** Guarda la ficha al frente; conserva las 200 más recientes y descarta las vencidas. */
export function guardarFichaOff(codigo: string, ficha: FichaOff, ahora = Date.now()): void {
  const nueva = fichaOffGuardadaSchema.safeParse({ codigo, fecha: ahora, ficha })
  if (!nueva.success || typeof localStorage === 'undefined') return
  const todas = [nueva.data, ...leerVigentes(ahora).filter((e) => e.codigo !== codigo)].slice(0, MAX_FICHAS_OFF)
  try {
    localStorage.setItem(CLAVE_FICHAS_OFF, JSON.stringify(todas))
  } catch {
    // Almacenamiento lleno: la caché es opcional, la ficha ya se mostró.
  }
}
