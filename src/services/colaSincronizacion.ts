import { almacen, leerJson, respaldar, soloValidos } from './almacenLocal'
import { duenoActual } from './duenoSesion'
import { esErrorDeRed } from './errorRed'
import { itemColaSchema, type ItemCola, type TipoCola } from '../schemas/cola.schemas'
import type { RepositorioRinde } from '../types/repositorio'

/**
 * Cola de sincronización (rinde:cola:v1). Guarda duelos y reportes que no llegaron por falta de red
 * y los sube con el repositorio cuando vuelve la conexión. Todo se valida con Zod al leer y escribir.
 */

export const CLAVE_COLA = 'rinde:cola:v1'

export interface EstadoCola {
  /** Solo los de la cuenta actual: los de otra persona, de invitado o sin dueño no se suben ni se anuncian. */
  pendientes: number
  /** Hora (ms) de la última subida con al menos un elemento; null si aún no hubo. */
  sincronizadoEn: number | null
}

type Oyente = (estado: EstadoCola) => void
const oyentes = new Set<Oyente>()
let sincronizadoEn: number | null = null
let sincronizando = false
let otraVez = false
let contador = 0

/** Esperas entre reintentos automáticos mientras queda algo de la cuenta actual por subir; la última se repite. */
export const ESPERAS_REINTENTO_MS = [20_000, 40_000, 80_000, 160_000, 300_000] as const

/** Entrada: reintentos ya hechos · Salida: cuánto esperar antes del siguiente (crece y se queda en 5 min). */
export function esperaReintento(hechos: number): number {
  const i = Math.min(Math.max(0, Math.floor(hechos)), ESPERAS_REINTENTO_MS.length - 1)
  return ESPERAS_REINTENTO_MS[i] ?? ESPERAS_REINTENTO_MS[0]
}

/** Un elemento que ya no se entiende se aparta con copia; los demás se envían igual. */
export function leerCola(): ItemCola[] {
  const { validos, descartados } = soloValidos(itemColaSchema, leerJson(CLAVE_COLA))
  if (descartados) respaldar(CLAVE_COLA)
  return validos
}

/** Un envío sin dueño nunca es de la cuenta actual, sea cual sea. */
const esDe = (dueno: string | null) => (item: ItemCola) => dueno !== null && item.dueno === dueno

export function estadoCola(): EstadoCola {
  return { pendientes: leerCola().filter(esDe(duenoActual())).length, sincronizadoEn }
}

function escribir(cola: ItemCola[]) {
  const a = almacen()
  if (a) {
    if (cola.length) a.setItem(CLAVE_COLA, JSON.stringify(cola))
    else a.removeItem(CLAVE_COLA)
  }
  avisarCola()
}

/** Repite el estado a las pantallas; también al cambiar de cuenta. */
export function avisarCola() {
  const estado = estadoCola()
  oyentes.forEach((oyente) => oyente(estado))
}

export function suscribirCola(oyente: Oyente): () => void {
  oyentes.add(oyente)
  return () => { oyentes.delete(oyente) }
}

/** Entrada: tipo, datos y la cuenta que lo guardó · Proceso: valida con Zod y añade al final · Salida: true si quedó en la cola. */
export function encolar(tipo: TipoCola, datos: unknown, dueno: string | null = duenoActual()): boolean {
  contador += 1
  const item = itemColaSchema.safeParse({ id: `${Date.now().toString(36)}-${contador}`, creado: new Date().toISOString(), tipo, datos, dueno })
  if (!item.success) return false
  escribir([...leerCola(), item.data])
  return true
}

/** Entrada: id de una comparación o reporte borrado · Proceso: retira su envío pendiente, para que no reaparezca. */
export function quitarDeCola(idEnvio: string) {
  const cola = leerCola()
  const resto = cola.filter((item) => item.datos.id !== idEnvio)
  if (resto.length < cola.length) escribir(resto)
}

/**
 * Entrada: repositorioParaSubir() · Proceso: sube en orden lo de la cuenta actual. Si falta red o cambia la
 * sesión, se detiene y conserva el resto; un rechazo deja ese elemento pendiente · Salida: cuántos subió.
 */
export async function sincronizarCola(repo: RepositorioRinde): Promise<number> {
  if (sincronizando) {
    otraVez = true
    return 0
  }
  const dueno = duenoActual()
  const cola = leerCola().filter(esDe(dueno))
  if (!cola.length) return 0
  sincronizando = true
  const hechos = new Set<string>()
  try {
    for (const item of cola) {
      if (duenoActual() !== dueno) break
      try {
        if (item.tipo === 'escaneo') await repo.guardarEscaneo({ ...item.datos, dueno })
        else await repo.reportarAlerta({ ...item.datos, dueno })
        hechos.add(item.id)
      } catch (error) {
        if (esErrorDeRed(error)) break
      }
    }
  } finally {
    sincronizando = false
  }
  if (hechos.size > 0 && duenoActual() === dueno) sincronizadoEn = Date.now()
  // Se parte de la cola actual: conserva lo que se guardó, y respeta lo que se borró, mientras se subía.
  escribir(leerCola().filter((item) => !hechos.has(item.id)))
  // Alguien pidió subir mientras tanto (p. ej. entró otra cuenta): se atiende al terminar.
  if (!otraVez) return hechos.size
  otraVez = false
  return hechos.size + await sincronizarCola(repo)
}
