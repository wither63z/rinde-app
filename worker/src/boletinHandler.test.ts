import { describe, expect, it, vi } from 'vitest'
import { cacheBoletin, handleBoletin, type BoletinDeps } from './boletinHandler'
import { validarNoticias, type Investigacion } from './boletinNoticias'

const ORIGEN = 'https://rinde.pages.dev'
const CFG = { allowedOrigins: [ORIGEN] }
const AHORA = new Date('2026-03-15T12:00:00Z')
const nota = (fuente: string, fecha = '2026-03-10') => ({ id: 'x', tema: 'precios', titulo: 'Titular de prueba ficticio', resumen: 'Resumen ficticio de una noticia de precios.', fecha, fuente })
const inv = (notas: unknown[], fuentes = [{ titulo: 'medio-demo.ec', uri: 'https://vertexaisearch.example/redir/1' }]): Investigacion =>
  ({ texto: `Aquí va: ${JSON.stringify({ notas })}`, fuentes })
const deps = (i: Investigacion = inv([nota('medio-demo.ec')])): BoletinDeps => ({ investigar: vi.fn(async () => i), ahora: () => AHORA })
const req = (method = 'GET', origin = ORIGEN) => new Request('https://api.example/api/gemini/boletin', { method, headers: { Origin: origin } })

describe('validarNoticias', () => {
  it('acepta solo notas cuya fuente salió en la búsqueda y enlaza la URL real', () => {
    const b = validarNoticias(inv([nota('medio-demo.ec'), nota('inventado.ec')]), AHORA)
    expect(b?.notas).toHaveLength(1)
    expect(b?.notas[0]?.fuente).toEqual({ nombre: 'medio-demo.ec', url: 'https://vertexaisearch.example/redir/1' })
  })
  it('descarta noticias de hace más de 30 días o con fecha futura', () => {
    expect(validarNoticias(inv([nota('medio-demo.ec', '2026-01-01')]), AHORA)).toBeNull()
    expect(validarNoticias(inv([nota('medio-demo.ec', '2026-04-01')]), AHORA)).toBeNull()
  })
  it('sin JSON o sin fuentes no hay boletín', () => {
    expect(validarNoticias({ texto: 'sin json', fuentes: [] }, AHORA)).toBeNull()
    expect(validarNoticias(inv([nota('medio-demo.ec')], []), AHORA)).toBeNull()
  })
})

describe('handleBoletin', () => {
  it('200 cacheable con noticias verificadas', async () => {
    const r = await handleBoletin(req(), deps(), CFG)
    expect(r.status).toBe(200)
    expect(r.headers.get('Cache-Control')).toContain('max-age=7200')
    expect(await r.json()).toMatchObject({ origen: 'ia', notas: [{ fecha: '2026-03-10' }] })
  })
  it('todas las respuestas llevan cabeceras de seguridad y OPTIONS anuncia GET', async () => {
    const casos = [req(), req('OPTIONS'), req('POST'), req('GET', 'https://otro.example')]
    for (const c of casos) {
      const r = await handleBoletin(c, deps(), CFG)
      expect([r.headers.get('x-content-type-options'), r.headers.get('referrer-policy')]).toEqual(['nosniff', 'no-referrer'])
    }
    expect((await handleBoletin(req('OPTIONS'), deps(), CFG)).headers.get('Access-Control-Allow-Methods')).toBe('GET, OPTIONS')
  })
  it('502 si no queda ninguna noticia verificable o Gemini falla', async () => {
    expect((await handleBoletin(req(), deps(inv([nota('otro.ec')])), CFG)).status).toBe(502)
    const d: BoletinDeps = { investigar: vi.fn(async () => { throw new Error('caído') }), ahora: () => AHORA }
    expect((await handleBoletin(req(), d, CFG)).status).toBe(502)
  })
  it('403 a orígenes no permitidos y 405 a POST, sin llamar a Gemini', async () => {
    const d = deps()
    expect((await handleBoletin(req('GET', 'https://otro.example'), d, CFG)).status).toBe(403)
    expect((await handleBoletin(req('POST'), d, CFG)).status).toBe(405)
    expect(d.investigar).not.toHaveBeenCalled()
  })
})

describe('caché del boletín', () => {
  it('solo un 200 es cacheable; los errores son no-store', () => {
    expect(cacheBoletin(200)).toBe('public, max-age=7200')
    for (const s of [403, 405, 502]) expect(cacheBoletin(s)).toBe('no-store')
  })
})
