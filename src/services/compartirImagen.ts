import { TARJETA, dibujarTarjeta, textoTarjeta, type ContenidoTarjeta } from '../lib/tarjetaCompartir'
import { dibujarReciboLista, textoRecibo } from '../lib/tarjetaLista'
import type { ListaCompra } from '../schemas/listaCompra.schemas'

export type ResultadoCompartir = 'compartida' | 'descargada' | 'copiada' | 'cancelada' | 'fallo'

function generarPng(dibujar: (ctx: CanvasRenderingContext2D) => void): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = TARJETA.ancho
  canvas.height = TARJETA.alto
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.resolve(null)
  dibujar(ctx)
  return new Promise((ok) => canvas.toBlob(ok, 'image/png'))
}

/**
 * Entrada: cómo dibujar la tarjeta, su texto y el nombre del archivo
 * Proceso: PNG 800x500 → navigator.share con archivo; si no se puede, descarga el PNG; si tampoco, copia el texto
 * Salida: qué se logró, para avisar a la persona
 */
async function compartir(dibujar: (ctx: CanvasRenderingContext2D) => void, texto: string, nombre: string): Promise<ResultadoCompartir> {
  try {
    const png = await generarPng(dibujar)
    if (png) {
      const archivo = new File([png], nombre, { type: 'image/png' })
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], text: texto })
        return 'compartida'
      }
      const url = URL.createObjectURL(png)
      const a = Object.assign(document.createElement('a'), { href: url, download: nombre })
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

/** Tarjeta de un duelo o de un reporte verificado. */
export const compartirTarjeta = (c: ContenidoTarjeta) => compartir((ctx) => dibujarTarjeta(ctx, c), textoTarjeta(c), 'rinde-tarjeta.png')

/** Recibo de la lista de compras. */
export const compartirReciboLista = (lista: ListaCompra) =>
  compartir((ctx) => dibujarReciboLista(ctx, lista), textoRecibo(lista), 'rinde-lista.png')

export const AVISO_COMPARTIR: Record<ResultadoCompartir, string> = {
  compartida: 'Tarjeta compartida.',
  descargada: 'Tarjeta descargada como imagen.',
  copiada: 'Copiamos el resultado como texto.',
  cancelada: '',
  fallo: 'No se pudo compartir. Intenta de nuevo.',
}
