import { almacen } from './almacenLocal'

/**
 * De quién es lo que se guarda ahora. Se recuerda la última cuenta comprobada porque sin internet Clerk no
 * carga, y justo entonces se usa la cola: lo guardado en la tienda debe seguir siendo de esa persona.
 */
export const CLAVE_DUENO = 'rinde:dueno:v1'

let actual: string | null | undefined

/** Entrada: id de la cuenta; null = invitado comprobado; undefined = todavía no se sabe (no cambia nada). */
export function registrarDueno(usuario: string | null | undefined): void {
  if (usuario === undefined) return
  actual = usuario
  try {
    if (usuario) almacen()?.setItem(CLAVE_DUENO, usuario)
    else almacen()?.removeItem(CLAVE_DUENO)
  } catch { /* sin espacio: vale lo que hay en memoria */ }
}

/** Salida: true solo si se comprobó que no hay sesión; sin red o mientras carga todavía no se sabe. */
export const esInvitado = () => actual === null

/** Salida: id de la cuenta dueña de lo que se guarde ahora, o null si es invitado. */
export function duenoActual(): string | null {
  if (actual !== undefined) return actual
  try {
    return almacen()?.getItem(CLAVE_DUENO) || null
  } catch {
    return null
  }
}
