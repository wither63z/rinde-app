import { afterEach, describe, expect, it, vi } from 'vitest'
import { CALIDAD_EVIDENCIA, prepararFotoEvidencia } from './fotoEvidencia'

const foto = new Blob(['foto ficticia'], { type: 'image/png' })

/** Canvas simulado: anota tamaño, orden de dibujo y codificación. */
function simular(ancho: number, alto: number, salida: Blob | null, conContexto = true) {
  const pasos: string[] = []
  const cerrar = vi.fn()
  const ctx = { fillStyle: '', fillRect: () => pasos.push('fondo'), drawImage: () => pasos.push('foto') }
  const canvas = {
    width: 0, height: 0,
    getContext: () => (conContexto ? ctx : null),
    toBlob: vi.fn((listo: (b: Blob | null) => void) => listo(salida)),
  }
  vi.stubGlobal('createImageBitmap', async () => ({ width: ancho, height: alto, close: cerrar }))
  vi.stubGlobal('document', { createElement: () => canvas })
  return { canvas, pasos, cerrar }
}

describe('prepararFotoEvidencia', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reduce a 800 px por el lado mayor y codifica en JPEG', async () => {
    const jpeg = new Blob(['x'], { type: 'image/jpeg' })
    const { canvas, pasos, cerrar } = simular(1600, 3200, jpeg)
    await expect(prepararFotoEvidencia(foto)).resolves.toBe(jpeg)
    expect([canvas.width, canvas.height]).toEqual([400, 800])
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', CALIDAD_EVIDENCIA)
    expect(pasos).toEqual(['fondo', 'foto'])
    expect(cerrar).toHaveBeenCalledOnce()
  })

  it('no agranda una foto pequeña', async () => {
    const { canvas } = simular(320, 240, new Blob(['x']))
    await prepararFotoEvidencia(foto)
    expect([canvas.width, canvas.height]).toEqual([320, 240])
  })

  it('avisa si el navegador no puede dibujar o codificar', async () => {
    simular(100, 100, null)
    await expect(prepararFotoEvidencia(foto)).rejects.toThrow('No se pudo preparar')
    simular(100, 100, null, false)
    await expect(prepararFotoEvidencia(foto)).rejects.toThrow('no permite procesar')
  })
})
