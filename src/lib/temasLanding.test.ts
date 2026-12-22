import { describe, expect, it } from 'vitest'
import { GUION_TEMA, TEMAS } from '../../landing/src/temas'

function memoria() {
  const datos = new Map<string, string>()
  return { getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => { datos.set(k, v) } }
}

/** Ejecuta el guion con un navegador simulado y devuelve el tema que dejó puesto. */
function visitar(search: string, localStorage: unknown, azar: number) {
  const document = { documentElement: { dataset: { tema: '' } } }
  const correr = new Function('document', 'location', 'localStorage', 'Math', GUION_TEMA)
  correr(document, { search }, localStorage, { floor: Math.floor, random: () => azar })
  return document.documentElement.dataset.tema
}

describe('tema de la landing', () => {
  it('reparte los cuatro temas por igual', () => {
    expect([0, 0.25, 0.5, 0.99].map((azar) => visitar('', memoria(), azar))).toEqual([...TEMAS])
  })
  it('repite el mismo tema en la siguiente visita', () => {
    const m = memoria()
    expect(visitar('', m, 0.5)).toBe('turquesa')
    expect(visitar('', m, 0)).toBe('turquesa')
  })
  it('la dirección manda, sin cambiar lo guardado', () => {
    const m = memoria()
    visitar('', m, 0)
    expect(visitar('?tema=mandarina', m, 0)).toBe('mandarina')
    expect(visitar('', m, 0.99)).toBe('cielo')
  })
  it('ignora un tema desconocido y resiste un navegador sin almacenamiento', () => {
    const bloqueado = { getItem: () => { throw new Error('bloqueado') } }
    expect(visitar('?tema=rojo', bloqueado, 0.25)).toBe('blanco')
  })
})
