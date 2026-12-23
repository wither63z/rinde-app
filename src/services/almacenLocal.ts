import type { z } from 'zod'

/**
 * Lectura tolerante de lo guardado en el teléfono. Una actualización puede cambiar un esquema: lo que ya no
 * se entiende se aparta, pero nunca arrastra al resto ni se pierde sin dejar copia.
 */

const PREFIJO_RESPALDO = 'rinde:respaldo:'

export const claveRespaldo = (clave: string) => PREFIJO_RESPALDO + clave

/** El almacenamiento puede faltar (null en Android), estar bloqueado o lanzar al pedirlo. */
export function almacen(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** Entrada: clave · Salida: el JSON guardado; undefined si no hay nada o está roto (y entonces deja copia). */
export function leerJson(clave: string): unknown {
  let crudo: string | null = null
  try {
    crudo = almacen()?.getItem(clave) ?? null
    return crudo === null ? undefined : JSON.parse(crudo)
  } catch {
    if (crudo !== null) respaldar(clave)
    return undefined
  }
}

/** Guarda tal cual lo que hay en `clave`, antes de que una escritura nueva lo reemplace. */
export function respaldar(clave: string): void {
  try {
    const a = almacen()
    const crudo = a?.getItem(clave)
    if (a && crudo && a.getItem(claveRespaldo(clave)) !== crudo) a.setItem(claveRespaldo(clave), crudo)
  } catch { /* sin espacio para la copia: la app sigue con lo que sí se entiende */ }
}

/** Entrada: esquema de UN elemento y la lista guardada · Salida: los válidos, y si hubo que apartar alguno. */
export function soloValidos<T>(esquema: z.ZodType<T>, lista: unknown): { validos: T[]; descartados: number } {
  if (!Array.isArray(lista)) return { validos: [], descartados: lista === undefined ? 0 : 1 }
  const validos = lista.flatMap((dato) => {
    const r = esquema.safeParse(dato)
    return r.success ? [r.data] : []
  })
  return { validos, descartados: lista.length - validos.length }
}
