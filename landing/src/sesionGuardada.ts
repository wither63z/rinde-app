/**
 * Entrada: cookies del sitio · Proceso: Clerk deja `__client_uat` (o `__client_uat_<sufijo>`) con la
 * hora del último inicio de sesión, y 0 cuando no hay sesión · Salida: true si conviene saltar a /app/.
 * Es una pista rápida sin cargar Clerk; la app vuelve a comprobar la sesión de verdad.
 */
export function haySesionGuardada(cookies = document.cookie): boolean {
  return /(?:^|;\s*)__client_uat(?:_[^=]+)?=([1-9]\d*)/.test(cookies)
}
