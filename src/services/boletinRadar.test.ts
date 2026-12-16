import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./configPublica', () => ({ configuracionPublica: { geminiEndpoint: 'https://w.test/api/gemini/scan' } }))
const respuesta = vi.fn<() => Promise<Response>>()
vi.mock('./transporte', () => ({ fetchRinde: () => respuesta() }))

const { obtenerBoletin } = await import('./boletinRadar')
const { BOLETIN_LOCAL } = await import('../data/boletinLocal')

const nota = { id: 'n1', tema: 'precios', titulo: 'Titular de prueba', resumen: 'Resumen de prueba del medio.', fecha: '2026-12-14', fuente: { nombre: 'medio.ec', url: 'https://medio.ec/n' } }
const boletin = (origen: string, notas: unknown[] = [nota]) => ({ generado: '2026-12-15T12:00:00.000Z', origen, notas })
const json = (cuerpo: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(cuerpo), { status }))

describe('obtenerBoletin: compatibilidad del contrato', () => {
  afterEach(() => respuesta.mockReset())
  it('acepta el Worker nuevo (origen rss)', async () => {
    respuesta.mockReturnValue(json(boletin('rss')))
    expect((await obtenerBoletin()).origen).toBe('rss')
  })
  it('sigue aceptando el Worker anterior (origen ia)', async () => {
    respuesta.mockReturnValue(json(boletin('ia')))
    expect((await obtenerBoletin()).origen).toBe('ia')
  })
  it('una respuesta con origen local del servidor no reemplaza a los consejos del dispositivo', async () => {
    respuesta.mockReturnValue(json(boletin('local', [{ ...nota, fuente: undefined, fecha: undefined }])))
    expect(await obtenerBoletin()).toBe(BOLETIN_LOCAL)
  })
  it('rss sin fuente o fecha, origen desconocido o 502 caen a los consejos locales', async () => {
    for (const r of [boletin('rss', [{ ...nota, fuente: undefined }]), boletin('otro'), { error: 'x' }]) {
      respuesta.mockReturnValue(json(r, 'error' in r ? 502 : 200))
      expect(await obtenerBoletin()).toBe(BOLETIN_LOCAL)
    }
  })
})
