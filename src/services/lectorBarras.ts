/** BarcodeDetector del navegador (Chrome Android, Edge). No existe en todos: la entrada manual siempre queda. */
interface Detector { detect(fuente: ImageBitmapSource): Promise<{ rawValue: string }[]> }
type ConstructorDetector = new (o: { formats: string[] }) => Detector

function constructor(): ConstructorDetector | null {
  const g = globalThis as { BarcodeDetector?: ConstructorDetector }
  return typeof g.BarcodeDetector === 'function' ? g.BarcodeDetector : null
}

export const hayLectorNativo = () => constructor() !== null

/** Entrada: foto del código · Proceso: BarcodeDetector (EAN/UPC) · Salida: dígitos leídos o null. Sin red ni IA. */
export async function leerCodigoDeFoto(foto: Blob): Promise<string | null> {
  const C = constructor()
  if (!C) return null
  try {
    const bitmap = await createImageBitmap(foto)
    const hallados = await new C({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }).detect(bitmap)
    bitmap.close()
    return hallados.map((h) => h.rawValue.replace(/\D/g, '')).find((v) => v.length >= 8) ?? null
  } catch {
    return null
  }
}
