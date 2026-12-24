import { codigoValido } from '../lib/buscarPorCodigo'
import { upcEaUpcA } from '../lib/codigoUpcE'

/** BarcodeDetector del navegador (Chrome Android, Edge). No existe en todos: la entrada manual siempre queda. */
interface Hallado { rawValue: string; format?: string }
interface Detector { detect(fuente: ImageBitmapSource): Promise<Hallado[]> }
type ConstructorDetector = new (o: { formats: string[] }) => Detector

const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e']
/** Leer cada cuadro del video calentaría el teléfono sin encontrar el código antes. */
export const PAUSA_LECTURA_MS = 150
/** readyState del video desde el que ya hay un cuadro que leer (HAVE_CURRENT_DATA). */
const HAY_CUADRO = 2

function constructor(): ConstructorDetector | null {
  const g = globalThis as { BarcodeDetector?: ConstructorDetector }
  return typeof g.BarcodeDetector === 'function' ? g.BarcodeDetector : null
}

export const hayLectorNativo = () => constructor() !== null

/** El visor necesita además la cámara del navegador, que solo existe en páginas https. */
export const hayEscaneoEnVivo = () =>
  hayLectorNativo() && typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'

/** UPC-E y EAN-8 tienen 8 dígitos y verificador distinto: solo el formato los separa. */
function digitos({ rawValue, format }: Hallado): string {
  const limpio = rawValue.replace(/\D/g, '')
  return (format === 'upc_e' && upcEaUpcA(limpio)) || limpio
}

/** Entrada: foto del código · Proceso: BarcodeDetector (EAN/UPC) · Salida: dígitos leídos o null. Sin red ni IA. */
export async function leerCodigoDeFoto(foto: Blob): Promise<string | null> {
  const C = constructor()
  if (!C) return null
  try {
    const bitmap = await createImageBitmap(foto)
    const hallados = await new C({ formats: FORMATOS }).detect(bitmap)
    bitmap.close()
    return hallados.map(digitos).find((v) => v.length >= 8) ?? null
  } catch {
    return null
  }
}

/**
 * Entrada: <video> en pantalla y qué hacer con cada código · Proceso: abre la cámara trasera y lee un cuadro cada 150 ms;
 * descarta lecturas cuyo dígito verificador no cuadra y no repite el mismo código seguido
 * Salida: función que detiene la lectura y apaga la cámara (se puede llamar varias veces, también antes de que abra).
 * `alFallar` avisa si no hay cámara, permiso o lector, para ofrecer la foto o escribir el código.
 */
export function iniciarEscaneoEnVivo(
  video: HTMLVideoElement, alDetectar: (codigo: string) => void, alFallar?: (error: unknown) => void,
): () => void {
  let activo = true
  let camara: MediaStream | null = null
  let cuadro = 0

  const detener = () => {
    activo = false
    cancelAnimationFrame(cuadro)
    camara?.getTracks().forEach((pista) => pista.stop())
    if (camara && video.srcObject === camara) video.srcObject = null
    camara = null
  }

  const leerEnBucle = (detector: Detector) => {
    let ocupado = false
    let ultimaLectura = -Infinity
    let ultimoCodigo = ''
    const leer = async () => {
      ocupado = true
      const hallados = await detector.detect(video).catch(() => [])
      ocupado = false
      const codigo = hallados.map(digitos).find(codigoValido)
      if (!activo || !codigo || codigo === ultimoCodigo) return
      ultimoCodigo = codigo
      alDetectar(codigo)
    }
    const paso = (ahora: number) => {
      if (!activo) return
      if (!ocupado && ahora - ultimaLectura >= PAUSA_LECTURA_MS && video.readyState >= HAY_CUADRO) {
        ultimaLectura = ahora
        void leer()
      }
      cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
  }

  const abrir = async () => {
    const C = constructor()
    if (!C || !hayEscaneoEnVivo()) throw new Error('Este navegador no lee códigos en vivo')
    const detector = new C({ formats: FORMATOS })
    const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
    camara = flujo
    // Se cerró el visor mientras la persona daba el permiso: la cámara no debe quedar encendida.
    if (!activo) return detener()
    video.srcObject = flujo
    video.muted = true
    video.playsInline = true
    await video.play()
    if (activo) leerEnBucle(detector)
  }

  abrir().catch((error: unknown) => {
    const seguia = activo
    detener()
    if (seguia) alFallar?.(error)
  })
  return detener
}
