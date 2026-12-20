import { TARJETA, dibujarTarjeta, textoTarjeta, type ContenidoTarjeta } from '../lib/tarjetaCompartir'

export type ResultadoCompartir = 'compartida' | 'descargada' | 'copiada' | 'cancelada' | 'fallo'

function generarPng(c: ContenidoTarjeta): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = TARJETA.ancho
  canvas.height = TARJETA.alto
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.resolve(null)
  dibujarTarjeta(ctx, c)
  return new Promise((ok) => canvas.toBlob(ok, 'image/png'))
}

/**
 * Entrada: contenido de la tarjeta
 * Proceso: PNG 800x500 → navigator.share con archivo; si no se puede, descarga el PNG; si tampoco, copia el texto
 * Salida: qué se logró, para avisar a la persona
 */
export async function compartirTarjeta(c: ContenidoTarjeta): Promise<ResultadoCompartir> {
  const texto = textoTarjeta(c)
  try {
    const png = await generarPng(c)
    if (png) {
      const archivo = new File([png], 'rinde-tarjeta.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], text: texto })
        return 'compartida'
      }
      const url = URL.createObjectURL(png)
      const a = Object.assign(document.createElement('a'), { href: url, download: 'rinde-tarjeta.png' })
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return 'descargada'
    }
    await navigator.clipboard.writeText(texto)
    return 'copiada'
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' ? 'cancelada' : 'fallo'
  }
}

export const AVISO_COMPARTIR: Record<ResultadoCompartir, string> = {
  compartida: 'Tarjeta compartida.',
  descargada: 'Tarjeta descargada como imagen.',
  copiada: 'Copiamos el resultado como texto.',
  cancelada: '',
  fallo: 'No se pudo compartir. Intenta de nuevo.',
}
