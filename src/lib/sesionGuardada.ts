/**
 * Entrada: cookies del sitio · Proceso: Clerk deja `__client_uat` (o `__client_uat_<sufijo>`) con la
 * hora del último inicio de sesión, y 0 cuando no hay sesión · Salida: true si hubo un inicio de sesión.
 * Es una pista rápida sin cargar Clerk; la sesión de verdad se comprueba después.
 */
export function haySesionGuardada(cookies = document.cookie): boolean {
  return /(?:^|;\s*)__client_uat(?:_[^=]+)?=([1-9]\d*)/.test(cookies)
}

/**
 * Entrada: cookies y dirección · Proceso: sesión guardada, regreso de Clerk (`__clerk_…`) o paso del ingreso (`#/…`)
 * Salida: true si Clerk debe cargarse al abrir; si no, espera a que alguien abra Cuenta.
 */
export function necesitaClerk(cookies: string, { search, hash }: { search: string; hash: string }): boolean {
  return haySesionGuardada(cookies) || /[?&#]__clerk_/.test(search + hash) || hash.startsWith('#/')
}
