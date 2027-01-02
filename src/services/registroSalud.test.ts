import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_EVENTOS_SALUD, MAX_MENSAJE_SALUD } from '../schemas/salud.schemas'
import { anotarAhorroRed, CLAVE_SALUD, limpiarMensaje, registrarFalloUi, resumenSaludLocal } from './registroSalud'

const guardado = new Map<string, string>()
const AHORA = new Date('2026-12-24T12:00:00.000Z')
const VACIO = { eventos: [], ahorro: { lecturas: 0, fichas: 0 }, fallos: 0, ultimoFallo: null }

beforeEach(() => {
  guardado.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('registroSalud', () => {
  it('guarda bloque, mensaje y fecha, con el más reciente primero', () => {
    registrarFalloUi('el buscador', new Error('primero'), new Date('2026-12-23T12:00:00.000Z'))
    registrarFalloUi('el Radar', new TypeError('segundo'), AHORA)
    expect(resumenSaludLocal()).toMatchObject({
      fallos: 2, ultimoFallo: AHORA.toISOString(), eventos: [{ bloque: 'el Radar', mensaje: 'segundo' }, { bloque: 'el buscador' }],
    })
  })

  it('conserva solo los 30 últimos', () => {
    for (let n = 0; n < MAX_EVENTOS_SALUD + 5; n++) registrarFalloUi('la lista', new Error(`fallo ${n}`), AHORA)
    const { eventos } = resumenSaludLocal()
    expect(eventos).toHaveLength(MAX_EVENTOS_SALUD)
    expect(eventos[0]?.mensaje).toBe('fallo 34')
  })

  it.each([
    ['No existe ana@demo.test', 'No existe [correo]'],
    ['GET https://demo.test/scans?user=ana falló', 'GET [enlace] falló'],
    ['Unexpected token in "Pan de Ana"', 'Unexpected token in [texto]'],
    ['cuenta user_2abcDEF rechazada', 'cuenta [id] rechazada'],
    ['llamar al 099 123 4567', 'llamar al [número]'],
    ["Cannot read properties of null (reading 'getItem')", "Cannot read properties of null (reading 'getItem')"],
  ])('limpia «%s»', (crudo, limpio) => {
    expect(limpiarMensaje(crudo)).toBe(limpio)
  })

  it('acorta el mensaje y acepta cualquier cosa lanzada', () => {
    expect(limpiarMensaje('ab '.repeat(100)).length).toBeLessThanOrEqual(MAX_MENSAJE_SALUD)
    const hostil = { toString() { throw new Error('no') } }
    for (const cosa of [undefined, null, 7, hostil]) expect(() => registrarFalloUi('', cosa, AHORA)).not.toThrow()
    expect(resumenSaludLocal().eventos[0]).toMatchObject({ bloque: 'sin nombre', mensaje: 'Error desconocido' })
  })

  it('cuenta las peticiones evitadas sin tocar los fallos', () => {
    registrarFalloUi('la lista', new Error('x'), AHORA)
    anotarAhorroRed('lecturas')
    anotarAhorroRed('fichas')
    anotarAhorroRed('fichas')
    expect(resumenSaludLocal()).toMatchObject({ fallos: 1, ahorro: { lecturas: 1, fichas: 2 } })
  })

  it.each(['{roto', 'null', '7', '{"eventos":7,"ahorro":[]}'])('un dato dañado (%s) no impide abrir', (crudo) => {
    guardado.set(CLAVE_SALUD, crudo)
    expect(resumenSaludLocal()).toEqual(VACIO)
  })

  it('aparta el evento manipulado y conserva los demás', () => {
    registrarFalloUi('la lista', new Error('x'), AHORA)
    const dato = JSON.parse(guardado.get(CLAVE_SALUD) ?? '{}') as { eventos: unknown[] }
    guardado.set(CLAVE_SALUD, JSON.stringify({ eventos: [{ bloque: 1 }, ...dato.eventos], ahorro: { lecturas: -1, fichas: 3 } }))
    expect(resumenSaludLocal()).toMatchObject({ fallos: 1, ahorro: { lecturas: 0, fichas: 3 } })
  })

  it('sin almacenamiento no lanza', () => {
    vi.stubGlobal('localStorage', null)
    expect(() => { registrarFalloUi('la lista', new Error('x')); anotarAhorroRed('lecturas') }).not.toThrow()
    expect(resumenSaludLocal()).toEqual(VACIO)
  })
})
