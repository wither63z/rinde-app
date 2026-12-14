import type { ScanImage } from '../services/geminiRinde'

/** Lado máximo enviado a Gemini: legible para letras pequeñas y liviano (~100–250 KB). */
export const MAX_LADO = 1024
/** Con «ahorro de datos móviles» (Cuenta): fotos más livianas, aún legibles para precio y cantidad. */
export const LADO_AHORRO = 768
export const CALIDAD_JPEG = 0.82

/**
 * Entrada: ancho y alto originales · Proceso: escala proporcional sin agrandar
 * Salida: dimensiones que caben en max × max
 */
export function ajustarDimensiones(ancho: number, alto: number, max = MAX_LADO) {
  const escala = Math.min(1, max / Math.max(ancho, alto))
  return { ancho: Math.round(ancho * escala), alto: Math.round(alto * escala) }
}

/**
 * Entrada: foto de cámara o galería · Proceso: reduce y re-codifica en JPEG (corrige rotación EXIF)
 * Salida: ScanImage en base64 sin prefijo, lista para Gemini
 */
export async function comprimirFoto(file: File, max = MAX_LADO): Promise<ScanImage> {
  const bitmap = await decodificar(file)
  const { ancho, alto } = ajustarDimensiones(bitmap.width, bitmap.height, max)
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no permite procesar la imagen')
  ctx.drawImage(bitmap, 0, 0, ancho, alto)
  if ('close' in bitmap) bitmap.close()
  const dataUrl = canvas.toDataURL('image/jpeg', CALIDAD_JPEG)
  return { base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mimeType: 'image/jpeg' }
}

/**
 * Decodifica la foto. Algunos WebView de Android (app móvil) no tienen createImageBitmap
 * o no aceptan sus opciones: en ese caso se usa <img>, que también respeta la rotación EXIF.
 */
async function decodificar(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // sigue con <img>
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}
