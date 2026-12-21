import { cuotaIaSchema, type CuotaIa } from '../schemas/cuotaIa.schemas'

export const CLAVE_CUOTA = 'rinde:cuota:v1'
export const CABECERA_CUOTA = 'X-Rinde-Cuota-Restante'
/** El cupo se cuenta por hora: pasado ese tiempo el número guardado ya no dice nada. */
export const VIGENCIA_CUOTA_MS = 60 * 60 * 1000

const oyentes = new Set<() => void>()

/** Para useSyncExternalStore: avisa cada vez que cambia el cupo. Devuelve cómo dejar de escuchar. */
export function suscribirCuotaIa(oyente: () => void): () => void {
  oyentes.add(oyente)
  return () => { oyentes.delete(oyente) }
}

function guardar(cuota: CuotaIa | null): void {
  try {
    if (cuota) localStorage.setItem(CLAVE_CUOTA, JSON.stringify(cuota))
    else localStorage.removeItem(CLAVE_CUOTA)
  } catch { /* sin almacenamiento: el cupo es informativo */ }
  oyentes.forEach((oyente) => oyente())
}

/** Entrada: token de Clerk · Salida: su `sub`, solo para saber de quién es el cupo (la firma la valida el servidor). */
export function usuarioDeToken(token: string): string | null {
  try {
    const parte = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/')
    const datos: unknown = JSON.parse(atob(parte ?? ''))
    return datos && typeof datos === 'object' && 'sub' in datos && typeof datos.sub === 'string' && datos.sub ? datos.sub : null
  } catch {
    return null
  }
}

/**
 * Entrada: respuesta del Worker y token con que se pidió · Proceso: lee la cabecera y la valida con Zod
 * Salida: cupo guardado. Si una respuesta correcta no lo trae, borra el anterior: ya gastó una lectura y sería falso.
 */
export function anotarCuota(respuesta: Pick<Response, 'ok' | 'headers'>, token: string | null, ahora = Date.now()): void {
  const crudo = respuesta.headers.get(CABECERA_CUOTA)
  const usuario = token ? usuarioDeToken(token) : null
  const cuota = cuotaIaSchema.safeParse({ restantes: crudo && /^\d+$/.test(crudo) ? Number(crudo) : null, usuario, leidoEn: ahora })
  if (cuota.success) guardar(cuota.data)
  else if (respuesta.ok) guardar(null)
}

/** Entrada: id de quien tiene la sesión · Salida: lecturas que le quedan en esta hora, o null si no se sabe. */
export function cuotaRestante(usuario: string | null | undefined, ahora = Date.now()): number | null {
  if (!usuario) return null
  try {
    const r = cuotaIaSchema.safeParse(JSON.parse(localStorage.getItem(CLAVE_CUOTA) ?? 'null'))
    if (!r.success || r.data.usuario !== usuario) return null
    const edad = ahora - r.data.leidoEn
    return edad >= 0 && edad < VIGENCIA_CUOTA_MS ? r.data.restantes : null
  } catch {
    return null
  }
}
