/**
 * Mensajes de la lectura con IA en español simple. Cada uno dice qué pasó y qué hacer ahora,
 * y siempre deja la salida que funciona sin cuenta ni internet: escribir los precios a mano.
 */

export const SIN_RED = 'No hay internet para leer la foto. Revisa tu conexión o escribe los precios a mano.'
export const SIN_IA = 'Esta versión no lee fotos. Escribe los precios a mano.'
export const LECTURA_INCOMPLETA = 'La lectura llegó incompleta. Reintenta o escribe los precios a mano.'

export interface MensajeHttp {
  mensaje: string
  reintentable: boolean
}

/**
 * Entrada: código HTTP del servidor de lectura, si exige sesión y el cupo restante que informó (null si no lo dijo)
 * Proceso: separa el límite personal por hora (cupo 0) de la saturación del servicio
 * Salida: mensaje accionable y si tiene sentido reintentar con las mismas fotos
 */
export function mensajeHttp(status: number, conSesion: boolean, cupoRestante: number | null): MensajeHttp {
  if (status === 401 && conSesion) {
    return { mensaje: 'Para leer fotos necesitas iniciar sesión. Escribir los precios a mano funciona sin cuenta.', reintentable: false }
  }
  if (status === 400) return { mensaje: 'No se pudo abrir esa foto. Tómala otra vez o escribe los precios a mano.', reintentable: false }
  if (status === 413) return { mensaje: 'Las fotos pesan demasiado. Tómalas otra vez un poco más cerca o escribe los precios a mano.', reintentable: false }
  if (status === 429 && cupoRestante === 0) {
    return { mensaje: 'Ya usaste todas tus lecturas con IA de esta hora. Puedes seguir comparando a mano y volver a leer fotos más tarde.', reintentable: false }
  }
  if (status === 429) return { mensaje: 'Hay muchas lecturas al mismo tiempo. Espera unos minutos y reintenta, o escribe los precios a mano.', reintentable: true }
  if (status === 403) return { mensaje: 'La lectura de fotos no está disponible ahora. Escribe los precios a mano.', reintentable: false }
  if (status >= 500) {
    return { mensaje: 'El servicio que lee las fotos no responde ahora. Tus fotos siguen aquí: reintenta en un momento o escribe los precios a mano.', reintentable: true }
  }
  return { mensaje: 'No se pudo leer la foto. Tómala con más luz, que se vea el precio, o escribe los precios a mano.', reintentable: true }
}

/** Entrada: valor de la cabecera de cupo · Salida: número de lecturas restantes, o null si no vino o no es válido. */
export function leerCupo(valor: string | null): number | null {
  return valor !== null && /^\d+$/.test(valor) ? Number(valor) : null
}
