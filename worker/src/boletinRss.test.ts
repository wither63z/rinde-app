import { describe, expect, it, vi } from 'vitest'
import { FEEDS_RSS, elegirNoticias, mismoTema, palabras, leerFeed, leerFeeds } from './boletinRss.ts'
import { handleBoletin } from './boletinHandler.ts'

const AHORA = new Date('2026-12-15T12:00:00Z')
const item = (t: string, d: string, link = 'https://medio.ec/n', desc = 'Entradilla del medio sobre el tema.') =>
  `<item><title><![CDATA[${t}]]></title><link>${link}</link><pubDate>${d}</pubDate><description><![CDATA[<p>${desc}</p>]]></description></item>`
const xml = (...items: string[]) => `<?xml version="1.0"?><rss><channel>${items.join('')}</channel></rss>`

describe('boletín por RSS', () => {
  it('lee ítems con CDATA, entidades y HTML, y descarta enlaces no https o sin fecha', () => {
    const r = leerFeed(xml(item('Sube el precio del arroz &amp; azúcar', 'Mon, 14 Dec 2026 10:00:00 GMT'), item('Sin fecha', 'nada'), item('Inseguro', 'Mon, 14 Dec 2026 10:00:00 GMT', 'http://x.ec')), 'medio.ec')
    expect(r).toHaveLength(1)
    expect(r[0]?.titulo).toBe('Sube el precio del arroz & azúcar')
    expect(r[0]?.entradilla).toBe('Entradilla del medio sobre el tema.')
  })

  it('solo temas de compra de los últimos 7 días, sin el mismo tema repetido y con máximo 3 por medio', () => {
    const items = [
      ...leerFeed(xml(item('IVA: qué cambia en la canasta', 'Mon, 14 Dec 2026 10:00:00 GMT', 'https://a.ec/1'), item('IVA: qué cambia en la canasta básica hoy', 'Mon, 14 Dec 2026 09:00:00 GMT', 'https://a.ec/2'),
        item('Precio de la gasolina en diciembre', 'Sun, 13 Dec 2026 10:00:00 GMT', 'https://a.ec/3'), item('Inflación de noviembre', 'Sat, 12 Dec 2026 10:00:00 GMT', 'https://a.ec/4'),
        item('Partido de fútbol', 'Mon, 14 Dec 2026 11:00:00 GMT', 'https://a.ec/5'), item('Precios de hace un mes', 'Sat, 14 Nov 2026 10:00:00 GMT', 'https://a.ec/6')), 'a.ec'),
      ...leerFeed(xml(item('Subsidio al diésel', 'Fri, 11 Dec 2026 10:00:00 GMT', 'https://b.ec/1')), 'b.ec'),
    ]
    const b = elegirNoticias(items, AHORA)
    expect(b?.origen).toBe('rss')
    expect(b?.notas.map((n) => n.fuente?.url)).toEqual(['https://a.ec/1', 'https://a.ec/3', 'https://a.ec/4', 'https://b.ec/1'])
    expect(b?.notas[0]).toMatchObject({ tema: 'precios', fecha: '2026-12-14', fuente: { nombre: 'a.ec' } })
  })

  it('publicada entre las 19:00 y las 23:59 de Ecuador lleva el día de Ecuador, no el de UTC', () => {
    const ahora = new Date('2026-12-24T03:57:00Z')
    const nota = (pubDate: string) => elegirNoticias(leerFeed(xml(item('Precio del pavo para Navidad', pubDate)), 'a.ec'), ahora)?.notas[0]
    expect(nota('Wed, 23 Dec 2026 19:00:00 -0500')).toMatchObject({ fecha: '2026-12-23', publicada: '2026-12-24T00:00:00.000Z' })
    expect(nota('Thu, 24 Dec 2026 03:30:00 GMT')).toMatchObject({ fecha: '2026-12-23', publicada: '2026-12-24T03:30:00.000Z' })
    // Reloj del medio adelantado: se queda en la hora actual.
    expect(nota('Thu, 24 Dec 2026 00:10:00 -0500') ?? null).toBeNull()
    expect(nota('Wed, 23 Dec 2026 23:30:00 -0500')).toMatchObject({ fecha: '2026-12-23', publicada: ahora.toISOString() })
  })

  it('mismoTema detecta titulares parecidos aunque cambie el orden', () => {
    expect(mismoTema(palabras('Sube el precio de la gasolina'), palabras('Gasolina: el precio sube desde hoy'))).toBe(true)
    expect(mismoTema(palabras('Sube el precio de la gasolina'), palabras('Inflación de noviembre'))).toBe(false)
  })

  it('sin noticias de compra devuelve null', () => {
    expect(elegirNoticias(leerFeed(xml(item('Fútbol', 'Mon, 14 Dec 2026 10:00:00 GMT')), 'a.ec'), AHORA)).toBeNull()
  })

  it('un feed caído no tumba a los demás', async () => {
    let n = 0
    const fetcher = (async () => (++n === 1 ? new Response('', { status: 500 }) : new Response(xml(item('Precio del pan', 'Mon, 14 Dec 2026 10:00:00 GMT'))))) as unknown as typeof fetch
    expect((await leerFeeds(fetcher, AbortSignal.timeout(1000))).length).toBe(FEEDS_RSS.length - 1)
  })

  it('registra por feed dominio, estado, tiempo e ítems, sin el cuerpo', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    let n = 0
    const fetcher = (async () => (++n === 1 ? new Response('secreto', { status: 403 }) : new Response(xml(item('Precio del pan', 'Mon, 14 Dec 2026 10:00:00 GMT'))))) as unknown as typeof fetch
    await leerFeeds(fetcher, AbortSignal.timeout(1000))
    const lineas = log.mock.calls.map((c) => JSON.parse(String(c[0])) as Record<string, unknown>)
    log.mockRestore()
    expect(lineas).toHaveLength(FEEDS_RSS.length)
    expect(lineas[0]).toMatchObject({ evento: 'boletin_feed', dominio: 'eluniverso.com', estado: 403, items: 0 })
    expect(Object.keys(lineas[1] ?? {}).sort()).toEqual(['dominio', 'estado', 'evento', 'items', 'ms'])
    expect(JSON.stringify(lineas)).not.toContain('secreto')
  })

  it('el handler usa RSS antes que Gemini y no lo llama si hay titulares', async () => {
    let gemini = 0
    const r = await handleBoletin(new Request('https://w/api/gemini/boletin'), {
      ahora: () => AHORA,
      titulares: async () => leerFeed(xml(item('Precio del pan sube', 'Mon, 14 Dec 2026 10:00:00 GMT')), 'a.ec'),
      investigar: async () => { gemini++; return { texto: '', fuentes: [] } },
    }, { allowedOrigins: [] })
    expect(r.status).toBe(200)
    expect(((await r.json()) as { origen: string }).origen).toBe('rss')
    expect(gemini).toBe(0)
  })
})
