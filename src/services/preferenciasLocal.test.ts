import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PREFERENCIAS_INICIALES } from '../schemas/preferencias.schemas'
import { CLAVE_PREFERENCIAS, guardarPreferencias, ivaPreferido, leerPreferencias, limpiarCacheLocal } from './preferenciasLocal'

/** localStorage mínimo en memoria (las pruebas corren en Node). */
function almacen() {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null,
    get length() { return m.size },
  }
}

describe('preferenciasLocal', () => {
  beforeEach(() => {
    const a = almacen()
    vi.stubGlobal('localStorage', new Proxy(a, { ownKeys: () => [...Array(a.length).keys()].map((i) => a.key(i) ?? ''), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('sin datos devuelve las iniciales', () => {
    expect(leerPreferencias()).toEqual(PREFERENCIAS_INICIALES)
  })
  it('descarta JSON inválido o fuera de esquema', () => {
    localStorage.setItem(CLAVE_PREFERENCIAS, '{"version":1,"iva":12}')
    expect(leerPreferencias()).toEqual(PREFERENCIAS_INICIALES)
    localStorage.setItem(CLAVE_PREFERENCIAS, 'no-json')
    expect(leerPreferencias()).toEqual(PREFERENCIAS_INICIALES)
  })
  it('guarda y vuelve a leer; el IVA preferido sale de ahí', () => {
    guardarPreferencias({ ...PREFERENCIAS_INICIALES, iva: 0, ivaIncluido: false, ciudad: 'Azogues' })
    expect(leerPreferencias().ciudad).toBe('Azogues')
    expect(ivaPreferido()).toEqual({ tasa: 0, incluido: false })
  })
  it('limpiar caché borra rinde:* menos las preferencias', () => {
    guardarPreferencias(PREFERENCIAS_INICIALES)
    localStorage.setItem('rinde:lista:v1', '{}')
    localStorage.setItem('otra-app', 'x')
    expect(limpiarCacheLocal()).toBe(1)
    expect(localStorage.getItem(CLAVE_PREFERENCIAS)).not.toBeNull()
    expect(localStorage.getItem('otra-app')).toBe('x')
  })
})
