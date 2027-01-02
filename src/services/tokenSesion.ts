/**
 * Puente entre Clerk (React) y los servicios: el proveedor de sesión registra cómo pedir el token
 * y Supabase/Worker lo consultan sin depender de React. null = invitado.
 */
import { esErrorDeRed } from './errorRed'

type ObtenerToken = () => Promise<string | null>

let obtener: ObtenerToken | null = null

export function registrarToken(fn: ObtenerToken | null) {
  obtener = fn
}

/**
 * Entrada: — · Proceso: pide a Clerk el token vigente
 * Salida: JWT, o null si no hay sesión. Si pedirlo falla por red, lanza ese error: «sin red» no es «sin sesión»,
 * y así el historial usa la copia del teléfono en vez de mostrarse vacío.
 */
export async function tokenSesion(): Promise<string | null> {
  if (!obtener) return null
  try {
    return await obtener()
  } catch (error) {
    if (esErrorDeRed(error)) throw error
    return null
  }
}
