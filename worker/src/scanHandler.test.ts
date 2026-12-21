import { describe, expect, it, vi } from 'vitest'
import { handleScan, type ScanDeps } from './scanHandler'

// JPEG mínimo: firma FF D8 FF + relleno. Solo importa la cabecera para la validación.
const JPEG = btoa('\xff\xd8\xff\xe0' + 'x'.repeat(40))
const PNG = btoa('\x89PNG\r\n\x1a\n' + 'x'.repeat(40))
const ORIGEN = 'https://rinde.pages.dev'
const CFG = { allowedOrigins: [ORIGEN, 'https://localhost'] }

function deps(over: Partial<ScanDeps> = {}): ScanDeps {
  return {
    verifyUser: vi.fn(async (t: string) => (t === 'ok' ? 'user-1' : null)),
    consumeQuota: vi.fn(async () => true),
    generate: vi.fn(async () => '{"products":[]}'),
    ...over,
  }
}

function req(body: unknown, headers: Record<string, string> = {}, method = 'POST') {
  return new Request('https://api.example/api/gemini/scan', {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ok', Origin: ORIGEN, ...headers },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  })
}

const valido = { images: [{ base64: JPEG, mimeType: 'image/jpeg' }] }

describe('handleScan', () => {
  it('responde 200 con el texto de Gemini y CORS del origen permitido', async () => {
    const d = deps()
    const r = await handleScan(req(valido), d, CFG)
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ text: '{"products":[]}' })
    expect(r.headers.get('access-control-allow-origin')).toBe(ORIGEN)
    expect(d.consumeQuota).toHaveBeenCalledOnce()
  })

  it('rechaza orígenes no permitidos sin llamar a nada', async () => {
    const d = deps()
    const r = await handleScan(req(valido, { Origin: 'https://evil.example' }), d, CFG)
    expect(r.status).toBe(403)
    expect(d.verifyUser).not.toHaveBeenCalled()
  })

  it('preflight OPTIONS devuelve 204 con cabeceras CORS', async () => {
    const r = await handleScan(req(null, {}, 'OPTIONS'), deps(), CFG)
    expect(r.status).toBe(204)
    expect(r.headers.get('access-control-allow-headers')).toContain('Authorization')
  })

  it('todas las respuestas llevan cabeceras de seguridad', async () => {
    const casos = [req(valido), req(null, {}, 'OPTIONS'), req(null, {}, 'GET'), req('{malo'), req(valido, { Origin: 'https://evil.example' })]
    for (const c of casos) {
      const r = await handleScan(c, deps(), CFG)
      expect([r.headers.get('x-content-type-options'), r.headers.get('referrer-policy')]).toEqual(['nosniff', 'no-referrer'])
    }
  })

  it('exige sesión válida de Supabase', async () => {
    const sinToken = await handleScan(req(valido, { Authorization: '' }), deps(), CFG)
    const tokenMalo = await handleScan(req(valido, { Authorization: 'Bearer malo' }), deps(), CFG)
    expect(sinToken.status).toBe(401)
    expect(tokenMalo.status).toBe(401)
  })

  it('devuelve 429 cuando se agota el cupo y no llama a Gemini', async () => {
    const d = deps({ consumeQuota: vi.fn(async () => false) })
    const r = await handleScan(req(valido), d, CFG)
    expect(r.status).toBe(429)
    expect(r.headers.get('retry-after')).toBeTruthy()
    expect(d.generate).not.toHaveBeenCalled()
  })

  it('no gasta cupo con peticiones inválidas', async () => {
    const d = deps()
    expect((await handleScan(req('{malo'), d, CFG)).status).toBe(400)
    expect((await handleScan(req({ images: [] }), d, CFG)).status).toBe(400)
    expect(d.consumeQuota).not.toHaveBeenCalled()
  })

  it('rechaza un archivo cuyo contenido no coincide con el tipo declarado', async () => {
    const r = await handleScan(req({ images: [{ base64: PNG, mimeType: 'image/jpeg' }] }), deps(), CFG)
    expect(r.status).toBe(400)
  })

  it('rechaza cuerpos demasiado grandes', async () => {
    const enorme = { images: [{ base64: 'A'.repeat(4_100_000), mimeType: 'image/jpeg' }] }
    expect((await handleScan(req(enorme), deps(), CFG)).status).toBe(413)
  })

  it('rechaza métodos y tipos de contenido incorrectos', async () => {
    expect((await handleScan(req(null, {}, 'GET'), deps(), CFG)).status).toBe(405)
    expect((await handleScan(req(valido, { 'Content-Type': 'text/plain' }), deps(), CFG)).status).toBe(415)
  })

  it('traduce errores del proveedor sin exponer detalles', async () => {
    const cupoGoogle = deps({ generate: vi.fn(async () => Promise.reject({ status: 429, message: 'secreto' })) })
    const otro = deps({ generate: vi.fn(async () => Promise.reject(new Error('stack interno'))) })
    const r1 = await handleScan(req(valido), cupoGoogle, CFG)
    const r2 = await handleScan(req(valido), otro, CFG)
    expect(r1.status).toBe(429)
    expect(r2.status).toBe(502)
    expect(JSON.stringify(await r2.json())).not.toContain('stack')
  })

  describe('cupo restante', () => {
    const cupo = (r: Response) => r.headers.get('x-rinde-cuota-restante')
    const quedan = (n: number | null) => ({ remainingQuota: vi.fn(async () => n) })
    const caida = vi.fn(async () => Promise.reject(new Error('x')))
    it('lo envía tras consumir y lo expone a la web', async () => {
      const d = deps(quedan(29))
      const r = await handleScan(req(valido), d, CFG)
      expect(cupo(r)).toBe('29')
      expect(r.headers.get('access-control-expose-headers')).toBe('X-Rinde-Cuota-Restante')
      expect(d.remainingQuota).toHaveBeenCalledExactlyOnceWith('ok')
    })
    it('también con el límite alcanzado y cuando Gemini falla', async () => {
      const limite = await handleScan(req(valido), deps({ ...quedan(0), consumeQuota: async () => false }), CFG)
      expect([limite.status, cupo(limite)]).toEqual([429, '0'])
      const fallo = await handleScan(req(valido), deps({ ...quedan(12), generate: caida }), CFG)
      expect([fallo.status, cupo(fallo)]).toEqual([502, '12'])
    })
    it.each([null, -1, 2.5, Number.NaN])('un valor no válido (%s) no se envía', async (n) => {
      const r = await handleScan(req(valido), deps(quedan(n)), CFG)
      expect([r.status, cupo(r)]).toEqual([200, null])
    })
    it('si la consulta falla o no existe, la lectura sale igual', async () => {
      for (const d of [deps({ remainingQuota: caida }), deps()]) {
        const r = await handleScan(req(valido), d, CFG)
        expect([r.status, cupo(r)]).toEqual([200, null])
      }
    })
    it('no se consulta sin sesión ni con datos inválidos', async () => {
      const d = deps(quedan(5))
      await handleScan(req(valido, { Authorization: 'Bearer malo' }), d, CFG)
      await handleScan(req('{malo'), d, CFG)
      expect(d.remainingQuota).not.toHaveBeenCalled()
    })
  })
})
