/** El servidor no llegó a procesar el pedido, o no se sabe: pasarela caída (502-504) o fallo de Cloudflare (520-524). */
const SIN_SERVIDOR = new Set([502, 503, 504, 520, 521, 522, 523, 524])
/** Sin respuesta en este tiempo se trata como falta de red, para que ninguna pantalla se quede esperando. */
export const LIMITE_MS = 15_000

/** Solo los fallos de red activan el respaldo; un rechazo de RLS o validación se propaga. */
export function esErrorDeRed(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  if (error instanceof TypeError) return true
  const mensaje = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? '')
  return /failed to fetch|network|fetch failed|load failed/i.test(mensaje)
}

/**
 * Entrada: envío y si es una escritura · Proceso: corta a los LIMITE_MS y, en escrituras, trata la pasarela
 * caída como falta de red (pudo guardarse o no) · Salida: respuesta completa o un error de red.
 */
export async function conLimite(enviar: (senal: AbortSignal) => Promise<Response>, escritura: boolean, ms = LIMITE_MS): Promise<Response> {
  const corte = new AbortController()
  let reloj: ReturnType<typeof setTimeout> | undefined
  // AbortError: el cliente de datos no lo reintenta, así que la espera total es una sola.
  const vencido = new Promise<never>((_, rechazar) => {
    reloj = setTimeout(() => { rechazar(new DOMException('network timeout', 'AbortError')); corte.abort() }, ms)
  })
  const completo = async () => {
    const r = await enviar(corte.signal)
    if (escritura && SIN_SERVIDOR.has(r.status)) throw new TypeError(`network: el servidor no respondió (${r.status})`)
    // Se lee todo aquí: una respuesta cortada a la mitad también cuenta como fallo de red.
    const cuerpo = await r.text()
    return new Response(cuerpo || null, { status: r.status, statusText: r.statusText, headers: r.headers })
  }
  try {
    return await Promise.race([completo(), vencido])
  } finally {
    clearTimeout(reloj)
  }
}
