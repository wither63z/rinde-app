import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hayEscaneoEnVivo, iniciarEscaneoEnVivo, leerCodigoDeFoto } from './lectorBarras'

const EAN = '7861234567898'
const detect = vi.fn()
const getUserMedia = vi.fn()
const parar = vi.fn()
const flujo = { getTracks: () => [{ stop: parar }, { stop: parar }] }
let cuadros: ((t: number) => void)[] = []

class DetectorFalso { detect = detect }
const crearVideo = () => ({ readyState: 4, srcObject: null, play: vi.fn(async () => {}) }) as unknown as HTMLVideoElement
const asentar = () => new Promise((listo) => setTimeout(listo, 0))
/** Avanza un cuadro de la pantalla en el instante dado. */
async function cuadro(ms: number) {
  const pendientes = cuadros
  cuadros = []
  pendientes.forEach((f) => f(ms))
  await asentar()
}

beforeEach(() => {
  cuadros = []
  detect.mockResolvedValue([])
  getUserMedia.mockResolvedValue(flujo)
  vi.stubGlobal('BarcodeDetector', DetectorFalso)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => cuadros.push(f))
  vi.stubGlobal('cancelAnimationFrame', () => { cuadros = [] })
})
afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks() })

describe('iniciarEscaneoEnVivo', () => {
  it('abre la cámara trasera sin audio y entrega el código una sola vez', async () => {
    const video = crearVideo()
    const alDetectar = vi.fn()
    detect.mockResolvedValue([{ rawValue: EAN, format: 'ean_13' }])
    iniciarEscaneoEnVivo(video, alDetectar)
    await asentar()
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: { ideal: 'environment' } }, audio: false })
    expect(video.srcObject).toBe(flujo)
    await cuadro(0)
    await cuadro(200)
    expect(detect).toHaveBeenCalledTimes(2)
    expect(alDetectar.mock.calls).toEqual([[EAN]])
  })

  it('espera 150 ms entre lecturas y no lee dos cuadros a la vez', async () => {
    iniciarEscaneoEnVivo(crearVideo(), vi.fn())
    await asentar()
    await cuadro(0)
    await cuadro(100)
    expect(detect).toHaveBeenCalledTimes(1)
    detect.mockReturnValue(new Promise(() => {}))
    await cuadro(150)
    await cuadro(400)
    expect(detect).toHaveBeenCalledTimes(2)
  })

  it('ignora lecturas dudosas, sigue tras un fallo y expande UPC-E', async () => {
    const alDetectar = vi.fn()
    detect.mockResolvedValueOnce([{ rawValue: '7861234567890' }])
      .mockRejectedValueOnce(new Error('cuadro ilegible'))
      .mockResolvedValueOnce([{ rawValue: '01234565', format: 'upc_e' }])
    iniciarEscaneoEnVivo(crearVideo(), alDetectar)
    await asentar()
    for (const t of [0, 200, 400]) await cuadro(t)
    expect(alDetectar.mock.calls).toEqual([['012345000065']])
  })

  it('al detener apaga todas las pistas y no lee más', async () => {
    const video = crearVideo()
    const detener = iniciarEscaneoEnVivo(video, vi.fn())
    await asentar()
    detener()
    detener()
    expect(parar).toHaveBeenCalledTimes(2)
    expect(video.srcObject).toBeNull()
    await cuadro(500)
    expect(detect).not.toHaveBeenCalled()
  })

  it('si se cierra antes de dar el permiso, la cámara se apaga al llegar', async () => {
    const video = crearVideo()
    iniciarEscaneoEnVivo(video, vi.fn())()
    await asentar()
    expect(parar).toHaveBeenCalledTimes(2)
    expect(video.srcObject).toBeNull()
  })

  it('avisa si niegan la cámara o si el navegador no lee códigos', async () => {
    const alFallar = vi.fn()
    getUserMedia.mockRejectedValueOnce(new DOMException('no', 'NotAllowedError'))
    iniciarEscaneoEnVivo(crearVideo(), vi.fn(), alFallar)
    await asentar()
    vi.stubGlobal('BarcodeDetector', undefined)
    expect(hayEscaneoEnVivo()).toBe(false)
    iniciarEscaneoEnVivo(crearVideo(), vi.fn(), alFallar)
    await asentar()
    expect(alFallar).toHaveBeenCalledTimes(2)
  })
})

it('leerCodigoDeFoto devuelve los dígitos o null', async () => {
  vi.stubGlobal('createImageBitmap', async () => ({ close: () => {} }))
  detect.mockResolvedValueOnce([{ rawValue: EAN }])
  await expect(leerCodigoDeFoto(new Blob(['x']))).resolves.toBe(EAN)
  await expect(leerCodigoDeFoto(new Blob(['x']))).resolves.toBeNull()
})
