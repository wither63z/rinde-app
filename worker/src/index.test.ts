import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'

const ORIGEN = 'https://rinde.pages.dev'
const ENV: Env = { GEMINI_API_KEY: 'demo', SUPABASE_URL: 'https://demo.example', SUPABASE_ANON_KEY: 'demo', ALLOWED_ORIGINS: `${ORIGEN}, https://localhost` }
const req = (ruta: string, init: RequestInit = {}, origen = ORIGEN) =>
  new Request(`https://api.example${ruta}`, { ...init, headers: { Origin: origen, Authorization: 'Bearer token-demo', 'Content-Type': 'application/json' } })
const seguras = (r: Response) => [r.headers.get('X-Content-Type-Options'), r.headers.get('Referrer-Policy')]
const red = vi.fn<(url: unknown) => Promise<Response>>()
const guardado = vi.fn<() => Promise<Response | undefined>>()

beforeEach(() => {
  vi.stubGlobal('fetch', red)
  vi.stubGlobal('caches', { default: { match: guardado, put: vi.fn(async () => undefined) } })
  for (const m of ['log', 'warn', 'error'] as const) vi.spyOn(console, m).mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); red.mockReset(); guardado.mockReset() })

describe('Worker', () => {
  it('ruta desconocida: 404 JSON con cabeceras de seguridad', async () => {
    const r = await worker.fetch(req('/otra'), ENV)
    expect(r.status).toBe(404)
    expect(r.headers.get('Content-Type')).toContain('application/json')
    expect(seguras(r)).toEqual(['nosniff', 'no-referrer'])
  })
  it('sin secretos: 503 que la web puede leer (CORS)', async () => {
    const r = await worker.fetch(req('/api/gemini/scan', { method: 'POST', body: '{}' }), { ...ENV, GEMINI_API_KEY: '' })
    expect(r.status).toBe(503)
    expect(r.headers.get('Access-Control-Allow-Origin')).toBe(ORIGEN)
  })
  it.each(['/api/gemini/scan', '/api/gemini/guia'])('%s con Supabase caído: 503 limpio, no una excepción', async (ruta) => {
    red.mockRejectedValue(new TypeError('fetch failed'))
    const r = await worker.fetch(req(ruta, { method: 'POST', body: '{}' }), ENV)
    expect(r.status).toBe(503)
    expect(await r.json()).toEqual({ error: 'Servicio no disponible. Intenta otra vez.' })
    expect(seguras(r)).toEqual(['nosniff', 'no-referrer'])
  })
  it('boletín guardado por una versión anterior: sale con CORS y cabeceras, sin tocar la red', async () => {
    guardado.mockResolvedValue(new Response('{"origen":"rss","notas":[]}', { status: 200 }))
    const r = await worker.fetch(req('/api/gemini/boletin'), ENV)
    expect(r.status).toBe(200)
    expect(seguras(r)).toEqual(['nosniff', 'no-referrer'])
    expect(r.headers.get('Access-Control-Allow-Origin')).toBe(ORIGEN)
    expect(r.headers.get('Cache-Control')).toContain('max-age=7200')
    expect(red).not.toHaveBeenCalled()
  })
  it('boletín para un origen ajeno: 403 sin leer caché ni RSS', async () => {
    const r = await worker.fetch(req('/api/gemini/boletin', {}, 'https://otro.example'), ENV)
    expect(r.status).toBe(403)
    expect(seguras(r)).toEqual(['nosniff', 'no-referrer'])
    expect(guardado).not.toHaveBeenCalled()
    expect(red).not.toHaveBeenCalled()
  })
})
