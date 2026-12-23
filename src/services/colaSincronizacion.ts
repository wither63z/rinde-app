import { almacen, leerJson, respaldar, soloValidos } from './almacenLocal'
import { itemColaSchema, type ItemCola, type TipoCola } from '../schemas/cola.schemas'
import type { RepositorioRinde } from '../types/repositorio'

/**
 * Cola de sincronización (rinde:cola:v1). Guarda duelos y reportes que no llegaron por falta de red
 * y los sube con el repositorio cuando vuelve la conexión. Todo se valida con Zod al leer y escribir.
 */

export const CLAVE_COLA = 'rinde:cola:v1'

export interface EstadoCola {
  pendientes: number
  /** Hora (ms) de la última subida con al menos un elemento; null si aún no hubo. */
  sincronizadoEn: number | null
}

/** Lo lanza el repositorio cuando falta red durante una sincronización (no se usa el respaldo local). */
export class SinRedError extends Error {
  constructor() {
    super('Sin red durante la sincronización')
    this.name = 'SinRedError'
  }
}

type Oyente = (estado: EstadoCola) => void
const oyentes = new Set<Oyente>()
let sincronizadoEn: number | null = null
let sincronizando = false
let contador = 0

/** Un elemento que ya no se entiende se aparta con copia; los demás se envían igual. */
export function leerCola(): ItemCola[] {
  const { validos, descartados } = soloValidos(itemColaSchema, leerJson(CLAVE_COLA))
  if (descartados) respaldar(CLAVE_COLA)
  return validos
}

export function estadoCola(): EstadoCola {
  return { pendientes: leerCola().length, sincronizadoEn }
}

function escribir(cola: ItemCola[]) {
  const a = almacen()
  if (a) {
    if (cola.length) a.setItem(CLAVE_COLA, JSON.stringify(cola))
    else a.removeItem(CLAVE_COLA)
  }
  const estado = estadoCola()
  oyentes.forEach((oyente) => oyente(estado))
}

export function suscribirCola(oyente: Oyente): () => void {
  oyentes.add(oyente)
  return () => { oyentes.delete(oyente) }
}

export const estaSincronizando = () => sincronizando

/** Entrada: tipo y datos · Proceso: valida con Zod y añade al final · Salida: true si quedó en la cola. */
export function encolar(tipo: TipoCola, datos: unknown): boolean {
  if (sincronizando) return false
  contador += 1
  const item = itemColaSchema.safeParse({ id: `${Date.now().toString(36)}-${contador}`, creado: new Date().toISOString(), tipo, datos })
  if (!item.success) return false
  escribir([...leerCola(), item.data])
  return true
}

/**
 * Entrada: repositorio (obtenerRepositorio()) · Proceso: sube en orden; si falta red se detiene y
 * conserva el resto; un rechazo (p. ej. sesión) deja ese elemento pendiente · Salida: cuántos subió.
 */
export async function sincronizarCola(repo: RepositorioRinde): Promise<number> {
  const cola = leerCola()
  if (sincronizando || !cola.length) return 0
  sincronizando = true
  const pendientes: ItemCola[] = []
  let subidos = 0
  try {
    for (const [i, item] of cola.entries()) {
      try {
        if (item.tipo === 'escaneo') await repo.guardarEscaneo(item.datos)
        else await repo.reportarAlerta(item.datos)
        subidos += 1
      } catch (error) {
        if (error instanceof SinRedError) {
          pendientes.push(...cola.slice(i))
          break
        }
        pendientes.push(item)
      }
    }
  } finally {
    sincronizando = false
  }
  if (subidos > 0) sincronizadoEn = Date.now()
  escribir([...pendientes, ...leerCola().filter((nuevo) => !cola.some((viejo) => viejo.id === nuevo.id))])
  return subidos
}
