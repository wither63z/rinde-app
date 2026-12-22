import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildResponseJsonSchema } from './scanContract'
import { CABECERA_CUPO } from '../worker/src/respuestas'
import { handleScan } from '../worker/src/scanHandler'

/** Integración de v2 sin red: servicio de la app → Worker real → Gemini simulado → Zod → cálculo. Datos ficticios. */
const ORIGEN = 'https://rinde.demo'
const TOKEN = `x.${btoa(JSON.stringify({ sub: 'demo_a' }))}.x`
const FOTO = { base64: btoa('\xff\xd8\xff\xe0' + 'x'.repeat(40)), mimeType: 'image/jpeg' }
const arroz = { product_name: 'Arroz Demo A', price: 1.5, quantity: 500, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' }
const arrozB = { ...arroz, product_name: 'Arroz Demo B', price: 2.4, quantity: 1000 }
const sin = (clave: string) => Object.fromEntries(Object.entries(arrozB).filter(([k]) => k !== clave))
const gemini = vi.fn<() => Promise<string>>()
const cupo = vi.fn(async () => true)
const memoria = new Map<string, string>()

beforeEach(() => {
  memoria.clear()
  vi.resetModules()
  vi.doMock('../src/services/configPublica', () => ({ configuracionPublica: { geminiEndpoint: 'https://worker.demo/api/gemini/scan' } }))
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null, setItem: (k: string, v: string) => void memoria.set(k, v), removeItem: (k: string) => void memoria.delete(k),
  })
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const headers = new Headers(init.headers)
    headers.set('Origin', ORIGEN)
    return handleScan(new Request(url, { ...init, headers }), {
      verifyUser: async (t) => (t === TOKEN ? 'demo_a' : null), consumeQuota: cupo, remainingQuota: async () => 29, generate: gemini,
    }, { allowedOrigins: [ORIGEN] })
  })
})
afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock('../src/services/configPublica'); gemini.mockReset(); cupo.mockClear() })

async function escanear(products: unknown, token: string | null = TOKEN) {
  gemini.mockResolvedValue(JSON.stringify({ products }))
  const { registrarToken } = await import('../src/services/tokenSesion')
  registrarToken(async () => token)
  const { scanProducts } = await import('../src/services/geminiRinde')
  return scanProducts([FOTO, FOTO])
}

describe('escáner de punta a punta, con Gemini simulado', () => {
  it('dos productos completos: el ganador lo calcula la app y se anota el cupo', async () => {
    const r = await escanear([arroz, arrozB])
    expect(r).toMatchObject({ status: 'ok', comparison: { ok: true, winner: 'B', unit: 'g' } })
    expect(r.status === 'ok' && r.comparison?.ok && r.comparison.savingsPercent).toBeCloseTo(20, 9)
    const { cuotaRestante } = await import('../src/services/cuotaIa')
    expect(cuotaRestante('demo_a')).toBe(29)
    expect(CABECERA_CUPO).toBe((await import('../src/services/cuotaIa')).CABECERA_CUOTA)
  })

  it.each([
    ['ausente', sin('price')], ['null', { ...arrozB, price: null }], ['0', { ...arrozB, price: 0 }],
    ['texto', { ...arrozB, price: '2,40' }], ['negativo', { ...arrozB, price: -1 }],
  ])('precio %s: no hay ganador, se dice qué falta y se conserva la lectura', async (_, b) => {
    const r = await escanear([arroz, b])
    expect(r.status).toBe('invalid_ai_output')
    expect(r).not.toHaveProperty('comparison')
    if (r.status !== 'invalid_ai_output') return
    expect(r.issues).toHaveLength(1)
    expect(r.issues[0]).toMatch(/^products\.1\.price:/)
    expect(JSON.parse(r.raw)).toMatchObject({ products: [arroz, { product_name: 'Arroz Demo B', quantity: 1000 }] })
  })

  it('una lectura sin precio no se guarda: repetir la foto vuelve a consultar', async () => {
    await escanear([arroz, sin('price')])
    await escanear([arroz, arrozB])
    expect(gemini).toHaveBeenCalledTimes(2)
    expect((await escanear([])).status).toBe('ok') // la lectura completa sí sale de la caché
    expect(gemini).toHaveBeenCalledTimes(2)
  })

  it('g frente a ml: lectura válida, pero sin ganador', async () => {
    const r = await escanear([arroz, { ...arrozB, unit: 'ml' }])
    expect(r).toMatchObject({ status: 'ok', comparison: { ok: false, reason: 'unidades_distintas' } })
  })

  it('un solo producto: no inventa el segundo', async () => {
    expect(await escanear([arroz])).toMatchObject({ status: 'ok', comparison: null })
  })

  it('sin sesión: pide ingresar, no gasta cupo ni llama a Gemini', async () => {
    expect(await escanear([arroz, arrozB], null)).toMatchObject({ status: 'error', requiresSignIn: true })
    expect(cupo).not.toHaveBeenCalled()
    expect(gemini).not.toHaveBeenCalled()
  })

  it('el esquema que recibe Gemini solo admite las unidades del motor', () => {
    expect(JSON.stringify(buildResponseJsonSchema())).toContain('"enum":["g","ml","unidades","usos"]')
  })
})
