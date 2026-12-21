import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CABECERA_CUOTA, CLAVE_CUOTA, VIGENCIA_CUOTA_MS, anotarCuota, cuotaRestante, suscribirCuotaIa, usuarioDeToken } from './cuotaIa'

const memoria = new Map<string, string>()
const token = (sub: unknown) => `x.${btoa(JSON.stringify({ sub })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}.x`
const respuesta = (cupo?: string, status = 200) => new Response('{}', { status, headers: cupo === undefined ? {} : { [CABECERA_CUOTA]: cupo } })
const AHORA = 1_800_000_000_000

beforeEach(() => {
  memoria.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null, setItem: (k: string, v: string) => void memoria.set(k, v), removeItem: (k: string) => void memoria.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('cupo de IA', () => {
  it('guarda el cupo, avisa y deja de avisar al cancelar', () => {
    const oyente = vi.fn()
    const cancelar = suscribirCuotaIa(oyente)
    anotarCuota(respuesta('12'), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA)).toBe(12)
    expect(oyente).toHaveBeenCalledTimes(1)
    cancelar()
    anotarCuota(respuesta('11'), token('demo_a'), AHORA)
    expect(oyente).toHaveBeenCalledTimes(1)
  })
  it('un 429 con cupo 0 también se anota', () => {
    anotarCuota(respuesta('0', 429), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA)).toBe(0)
  })
  it('es de quien lo recibió: otra cuenta o sin sesión no lo ven', () => {
    anotarCuota(respuesta('5'), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_b', AHORA)).toBeNull()
    expect(cuotaRestante(null, AHORA)).toBeNull()
  })
  it('caduca a la hora y no acepta fechas futuras', () => {
    anotarCuota(respuesta('5'), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA + VIGENCIA_CUOTA_MS - 1)).toBe(5)
    expect(cuotaRestante('demo_a', AHORA + VIGENCIA_CUOTA_MS)).toBeNull()
    expect(cuotaRestante('demo_a', AHORA - 1)).toBeNull()
  })
  it('sin cabecera: una respuesta correcta borra el número viejo; un fallo lo conserva', () => {
    anotarCuota(respuesta('5'), token('demo_a'), AHORA)
    anotarCuota(respuesta(undefined, 502), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA)).toBe(5)
    anotarCuota(respuesta(), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA)).toBeNull()
  })
  it.each(['-1', '1.5', 'abc', '', '99999'])('no acepta la cabecera «%s»', (malo) => {
    anotarCuota(respuesta(malo), token('demo_a'), AHORA)
    expect(cuotaRestante('demo_a', AHORA)).toBeNull()
  })
  it('almacenamiento manipulado o ausente: no se sabe', () => {
    memoria.set(CLAVE_CUOTA, '{"restantes":"30"}')
    expect(cuotaRestante('demo_a', AHORA)).toBeNull()
    vi.stubGlobal('localStorage', undefined)
    expect(() => anotarCuota(respuesta('5'), token('demo_a'), AHORA)).not.toThrow()
    expect(cuotaRestante('demo_a', AHORA)).toBeNull()
  })
  it('lee el usuario del token y rechaza los malformados', () => {
    expect(usuarioDeToken(token('demo_ñandú?>'))).not.toBeNull()
    for (const malo of ['', 'abc', 'a.b.c', token(7), token('')]) expect(usuarioDeToken(malo)).toBeNull()
  })
})

describe('se anota al usar la IA', () => {
  it('lectura de fotos y consulta a Rindi', async () => {
    vi.resetModules()
    vi.doMock('./configPublica', () => ({ configuracionPublica: { geminiEndpoint: 'https://worker.demo/api/gemini/scan' } }))
    const { registrarToken } = await import('./tokenSesion')
    registrarToken(async () => token('demo_a'))
    const producto = { product_name: 'Arroz Demo', price: 2, quantity: 1000, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' }
    const cuerpos = [{ text: JSON.stringify({ products: [producto] }) }, { respuesta: 'Usa Manual.', destino: 'manual' }]
    let llamada = 0
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(cuerpos[llamada]), { headers: { [CABECERA_CUOTA]: String(20 - llamada++) } }))
    const { scanProducts } = await import('./geminiRinde')
    const { preguntarRindi } = await import('./guiaRindi')
    expect((await scanProducts([{ base64: 'AAAA', mimeType: 'image/jpeg' }])).status).toBe('ok')
    expect(cuotaRestante('demo_a')).toBe(20)
    expect((await preguntarRindi('¿Cómo comparo sin internet?')).ok).toBe(true)
    expect(cuotaRestante('demo_a')).toBe(19)
    vi.doUnmock('./configPublica')
  })
})
