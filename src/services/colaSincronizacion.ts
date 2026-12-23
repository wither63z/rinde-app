import { almacen, leerJson, respaldar, soloValidos } from './almacenLocal'
import { esErrorDeRed } from './errorRed'
import { nuevoId } from '../lib/nuevoId'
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

/** Entrada: tipo y datos · Proceso: valida con Zod y añade al final · Salida: true si quedó en la cola. */
export function encolar(tipo: TipoCola, datos: unknown): boolean {
  contador += 1
  const item = itemColaSchema.safeParse({ id: `${Date.now().toString(36)}-${contador}`, creado: new Date().toISOString(), tipo, datos })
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

/** Lo guardado por una versión anterior no trae identificador: se anota antes de enviar, para poder repetir sin duplicar. */
function colaIdentificada(): ItemCola[] {
  const cola = leerCola()
  if (cola.every((item) => item.datos.id)) return cola
  const lista = cola.map((item) => ({ ...item, datos: { ...item.datos, id: item.datos.id ?? nuevoId() } }) as ItemCola)
  escribir(lista)
  return lista
}

/**
 * Entrada: repositorioParaSubir() · Proceso: sube en orden; si falta red se detiene y
 * conserva el resto; un rechazo (p. ej. sesión) deja ese elemento pendiente · Salida: cuántos subió.
 */
export async function sincronizarCola(repo: RepositorioRinde): Promise<number> {
  if (sincronizando) return 0
  const cola = colaIdentificada()
  if (!cola.length) return 0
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
        if (esErrorDeRed(error)) {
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
  // Se parte de la cola actual: conserva lo que se guardó, y respeta lo que se borró, mientras se subía.
  const hechos = new Set(cola.filter((item) => !pendientes.includes(item)).map((item) => item.id))
  escribir(leerCola().filter((item) => !hechos.has(item.id)))
  return subidos
}
