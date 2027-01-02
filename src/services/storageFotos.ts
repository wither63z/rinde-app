import { nuevoId } from '../lib/nuevoId'
import { configuracionPublica } from './configPublica'
import { usuarioDeToken } from './cuotaIa'
import { conLimite } from './errorRed'
import { tokenSesion } from './tokenSesion'
import { fetchRinde } from './transporte'

/** Bucket privado: las políticas de 0008 solo dejan escribir en la carpeta de la propia cuenta. */
export const BUCKET_FOTOS = 'label-photos'
export const MAX_FOTO_BYTES = 2 * 1024 * 1024
const TIPOS_FOTO: ReadonlySet<string> = new Set(['image/jpeg', 'image/png', 'image/webp'])

/** Entrada: archivo · Salida: por qué no se puede subir, o null si está bien. */
export function motivoRechazo(foto: Blob): string | null {
  if (!TIPOS_FOTO.has(foto.type)) return 'La foto debe ser JPEG, PNG o WebP'
  if (foto.size === 0) return 'La foto está vacía'
  if (foto.size > MAX_FOTO_BYTES) return 'La foto pesa más de 2 MB'
  return null
}

function mensajeEstado(estado: number): string {
  if (estado === 401 || estado === 403) return 'Tu cuenta no tiene permiso para subir esta foto. Vuelve a iniciar sesión.'
  if (estado === 413) return 'La foto pesa demasiado'
  return `No se pudo subir la foto (${estado})`
}

/**
 * Entrada: foto ya preparada (ver lib/fotoEvidencia.ts) · Proceso: valida tipo, peso y sesión, y la envía a Storage
 * con el token de la cuenta · Salida: ruta dentro del bucket, `<cuenta>/<id>.jpg`, para `photo_paths`.
 */
export async function subirFotoAStorage(foto: Blob): Promise<string> {
  const motivo = motivoRechazo(foto)
  if (motivo) throw new Error(motivo)
  const { supabaseUrl, supabaseAnon } = configuracionPublica
  if (!supabaseUrl || !supabaseAnon) throw new Error('Las fotos en línea no están configuradas')
  const token = await tokenSesion()
  const cuenta = token ? usuarioDeToken(token) : null
  // El id es una carpeta: con «/» o «..» la ruta apuntaría a otro sitio.
  if (!token || !cuenta || !/^[\w-]+$/.test(cuenta)) throw new Error('Inicia sesión para subir la foto')

  const ruta = `${cuenta}/${nuevoId()}.jpg`
  const respuesta = await conLimite((signal) => fetchRinde(
    `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/${BUCKET_FOTOS}/${ruta}`,
    {
      method: 'POST',
      headers: { apikey: supabaseAnon, Authorization: `Bearer ${token}`, 'Content-Type': foto.type },
      body: foto,
      signal,
    },
  ), true)
  if (!respuesta.ok) throw new Error(mensajeEstado(respuesta.status))
  return ruta
}
