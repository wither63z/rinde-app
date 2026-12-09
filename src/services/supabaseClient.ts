import { configuracionPublica } from './configPublica'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { tokenSesion } from './tokenSesion'
import { fetchRinde } from './transporte'

const url = configuracionPublica.supabaseUrl
const anonKey = configuracionPublica.supabaseAnon

/**
 * Cliente único de Supabase. Es `null` si faltan las variables de entorno:
 * en ese caso la app funciona en modo offline/demo.
 * La sesión la da Clerk (proveedor externo de Supabase): cada petición lleva su token y RLS
 * identifica al usuario con auth.jwt()->>'sub' (migración 0007). Sin sesión se usa la clave publicable.
 */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { accessToken: tokenSesion, global: { fetch: fetchRinde } }) : null

export const isSupabaseConfigured = supabase !== null

export const LABEL_PHOTOS_BUCKET = 'label-photos'
