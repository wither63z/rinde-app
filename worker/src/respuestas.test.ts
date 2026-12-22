import { afterEach, describe, expect, it, vi } from 'vitest'
import { atender, json, leerLimitado, preflight } from './respuestas'

const ORIGEN = 'https://rinde.pages.dev'
const CFG = { allowedOrigins: [ORIGEN] }
const req = (body?: BodyInit, headers: Record<string, string> = {}) =>
  new Request('https://api.example/api/gemini/guia?dato=privado', { method: 'POST', body, headers: { Origin: ORIGEN, ...headers } })
afterEach(() => vi.restoreAllMocks())

describe('cabeceras de seguridad', () => {
  it.each([['json', json(200, {})], ['preflight', preflight({})]])('%s las lleva siempre', (_n, r) => {
    expect(r.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(r.headers.get('Referrer-Policy')).toBe('no-referrer')
  })
  it('una cabecera extra no puede quitarlas y sí cambiar la caché', () => {
    const r = json(200, {}, { 'X-Content-Type-Options': 'otro', 'Cache-Control': 'public, max-age=5' })
    expect(r.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(r.headers.get('Cache-Control')).toBe('public, max-age=5')
    expect(json(500, {}).headers.get('Cache-Control')).toBe('no-store')
  })
})

describe('leerLimitado', () => {
  it('acepta el límite exacto en bytes y rechaza uno más', async () => {
    expect(await leerLimitado(req('ñandú'), 7)).toBe('ñandú')
    expect(await leerLimitado(req('ñandú'), 6)).toBeNull()
  })
  it('corta por Content-Length sin leer; sin cuerpo devuelve vacío', async () => {
    expect(await leerLimitado(req('a', { 'Content-Length': '999' }), 10)).toBeNull()
    expect(await leerLimitado(req(), 10)).toBe('')
  })
})

describe('atender', () => {
  it('registra ruta, método, estado y duración, sin datos de la petición', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    await atender(req('{"mensaje":"secreto"}', { Authorization: 'Bearer token-demo' }), CFG, async () => json(401, {}))
    const linea = String(log.mock.calls[0]?.[0])
    expect(JSON.parse(linea)).toEqual({ evento: 'peticion', ruta: '/api/gemini/guia', metodo: 'POST', estado: 401, ms: expect.any(Number) })
    expect(linea).not.toMatch(/secreto|token-demo|privado/)
  })
  it('un fallo inesperado sale como 503 JSON con CORS y sin detalles internos', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const r = await atender(req(), CFG, async () => { throw new TypeError('detalle interno') })
    expect(r.status).toBe(503)
    expect(r.headers.get('Access-Control-Allow-Origin')).toBe(ORIGEN)
    expect(r.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(await r.text()).not.toContain('detalle')
    expect(String(log.mock.calls[0]?.[0])).toContain('"error":"TypeError"')
    expect(String(log.mock.calls[0]?.[0])).not.toContain('detalle')
  })
})
