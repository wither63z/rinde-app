import { ajustarDimensiones, decodificar } from './imagen'

/** Foto que respalda una comparación: basta con que se lea el precio, no va a la IA. */
export const LADO_EVIDENCIA = 800
export const CALIDAD_EVIDENCIA = 0.78

/**
 * Entrada: foto de cámara o galería · Proceso: la redibuja a ≤ 800 px y la codifica en JPEG
 * Salida: foto nueva sin metadatos. Al redibujarla se pierde el EXIF, incluida la ubicación GPS.
 */
export async function prepararFotoEvidencia(foto: Blob): Promise<Blob> {
  const original = await decodificar(foto)
  const { ancho, alto } = ajustarDimensiones(original.width, original.height, LADO_EVIDENCIA)
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no permite procesar la imagen')
  // JPEG no tiene transparencia: sin fondo, un PNG transparente saldría negro.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, ancho, alto)
  ctx.drawImage(original, 0, 0, ancho, alto)
  if ('close' in original) original.close()
  const jpeg = await new Promise<Blob | null>((listo) => canvas.toBlob(listo, 'image/jpeg', CALIDAD_EVIDENCIA))
  if (!jpeg) throw new Error('No se pudo preparar la foto')
  return jpeg
}
