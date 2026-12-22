import type { ScanDeps } from './scanHandler.ts'

export interface ConfigSupabase {
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
}

/** El cupo restante es informativo: si Supabase tarda, la lectura no espera más de esto. */
const ESPERA_CUPO_MS = 3000

/**
 * Entrada: URL y clave publicable · Proceso: llama a las RPC con el token de Clerk; la base identifica a la persona
 * Salida: sesión y cupo para los handlers de escaneo y de Rindi
 */
export function depsSupabase(cfg: ConfigSupabase): Pick<ScanDeps, 'verifyUser' | 'consumeQuota'> & Required<Pick<ScanDeps, 'remainingQuota'>> {
  const base = cfg.SUPABASE_URL.replace(/\/+$/, '')
  const rpc = (nombre: string, token: string, signal?: AbortSignal) => fetch(`${base}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
    signal,
  })

  return {
    async verifyUser(token) {
      // Supabase valida el token de Clerk (proveedor externo) y devuelve su `sub` (migración 0007).
      const r = await rpc('usuario_actual', token)
      if (!r.ok) return null
      const id: unknown = await r.json()
      return typeof id === 'string' && id !== '' ? id : null
    },

    async consumeQuota(token) {
      // usuario_actual() identifica a quién descontar (migración 0007).
      const r = await rpc('consume_gemini_quota', token)
      return r.ok && (await r.json()) === true
    },

    async remainingQuota(token) {
      // Migración 0010. Si la base aún no la tiene, PostgREST responde 404 y no se envía la cabecera.
      const r = await rpc('estado_cuota_gemini', token, AbortSignal.timeout(ESPERA_CUPO_MS))
      if (!r.ok) return null
      const estado: unknown = await r.json()
      return estado && typeof estado === 'object' && 'restantes' in estado && typeof estado.restantes === 'number' ? estado.restantes : null
    },
  }
}
