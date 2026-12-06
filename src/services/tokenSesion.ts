/**
 * Puente entre Clerk (React) y los servicios: el proveedor de sesión registra cómo pedir el token
 * y Supabase/Worker lo consultan sin depender de React. null = invitado.
 */
type ObtenerToken = () => Promise<string | null>

let obtener: ObtenerToken | null = null

export function registrarToken(fn: ObtenerToken | null) {
  obtener = fn
}

/** Entrada: — · Proceso: pide a Clerk el token vigente · Salida: JWT o null si no hay sesión. */
export async function tokenSesion(): Promise<string | null> {
  try {
    return obtener ? await obtener() : null
  } catch {
    return null
  }
}
