import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { depsSupabase } from './supabase'

const red = vi.fn<(url: string, init: RequestInit) => Promise<Response>>()
const d = depsSupabase({ SUPABASE_URL: 'https://demo.example//', SUPABASE_ANON_KEY: 'clave-demo' })
const responde = (cuerpo: unknown, status = 200) => red.mockResolvedValue(new Response(JSON.stringify(cuerpo), { status }))
beforeEach(() => { vi.stubGlobal('fetch', red) })
afterEach(() => { vi.unstubAllGlobals(); red.mockReset() })

describe('depsSupabase', () => {
  it('consulta el cupo con el token de la persona y un tiempo límite', async () => {
    responde({ usadas: 4, restantes: 26, limite: 30 })
    expect(await d.remainingQuota('token-demo')).toBe(26)
    const [url, init] = red.mock.calls[0] ?? []
    expect(url).toBe('https://demo.example/rest/v1/rpc/estado_cuota_gemini')
    expect(init).toMatchObject({ method: 'POST', body: '{}', headers: { apikey: 'clave-demo', Authorization: 'Bearer token-demo' } })
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })
  it.each([['sin la migración 0010', { code: 'PGRST202' }, 404], ['sin sesión', null, 200], ['forma inesperada', { restantes: '26' }, 200]])(
    'cupo desconocido %s: null', async (_n, cuerpo, status) => {
      responde(cuerpo, status)
      expect(await d.remainingQuota('t')).toBeNull()
    })
  it('usuario: solo un id de texto no vacío con respuesta correcta', async () => {
    responde('user_demo'); expect(await d.verifyUser('t')).toBe('user_demo')
    responde(''); expect(await d.verifyUser('t')).toBeNull()
    responde(null); expect(await d.verifyUser('t')).toBeNull()
    responde('user_demo', 401); expect(await d.verifyUser('t')).toBeNull()
  })
  it('consumo: solo true exacto con respuesta correcta', async () => {
    responde(true); expect(await d.consumeQuota('t')).toBe(true)
    responde(false); expect(await d.consumeQuota('t')).toBe(false)
    responde('true'); expect(await d.consumeQuota('t')).toBe(false)
    responde(true, 500); expect(await d.consumeQuota('t')).toBe(false)
  })
})
