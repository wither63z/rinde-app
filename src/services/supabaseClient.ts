import { PostgrestClient } from '@supabase/postgrest-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { configuracionPublica } from './configPublica'
import { conLimite } from './errorRed'
import { tokenSesion } from './tokenSesion'
import { fetchRinde } from './transporte'

/**
 * Entrada: URL, clave publicable, fuente del token y fetch · Proceso: cliente PostgREST que firma cada petición igual que
 * supabase-js (apikey + Bearer del token, o de la clave sin sesión) · Salida: cliente de datos, sin auth, realtime ni storage.
 */
export function crearClienteDatos(url: string, clave: string, token: () => Promise<string | null>, enviar: typeof fetch) {
  return new PostgrestClient(`${url.replace(/\/+$/, '')}/rest/v1`, {
    async fetch(entrada, init) {
      return conLimite(async (signal) => {
        const cabeceras = new Headers(init?.headers)
        cabeceras.set('apikey', clave)
        cabeceras.set('Authorization', `Bearer ${(await token()) ?? clave}`)
        return enviar(entrada, { ...init, headers: cabeceras, signal })
      }, !['GET', 'HEAD'].includes(init?.method ?? 'GET'))
    },
  })
}

const url = configuracionPublica.supabaseUrl
const anonKey = configuracionPublica.supabaseAnon

/**
 * Cliente único de datos. Es `null` si faltan las variables de entorno: la app funciona en modo offline/demo.
 * La sesión la da Clerk (proveedor externo de Supabase): cada petición lleva su token y RLS
 * identifica al usuario con auth.jwt()->>'sub' (migración 0007). Sin sesión se usa la clave publicable.
 * El tipo SupabaseClient se conserva por las pantallas que lo piden, pero en ejecución solo existen from() y rpc():
 * si hace falta Storage, cargar @supabase/supabase-js con import() (pesa unos 290 kB).
 */
export const supabase: SupabaseClient | null =
  url && anonKey ? (crearClienteDatos(url, anonKey, tokenSesion, fetchRinde) as unknown as SupabaseClient) : null

export const isSupabaseConfigured = supabase !== null

export const LABEL_PHOTOS_BUCKET = 'label-photos'
