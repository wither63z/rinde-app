import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_FICHAS_OFF, MAX_FICHAS_OFF, VIGENCIA_OFF_MS, fichaOffEnCache, guardarFichaOff } from './cacheFichasOff'
import { buscarEnOpenFoodFacts } from './openFoodFacts'

const fetchRinde = vi.hoisted(() => vi.fn())
vi.mock('./transporte', () => ({ fetchRinde }))

const CODIGO = '7861000000017'
const ficha = { nombre: 'Fideo de prueba', cantidad: 400, unidad: 'g' as const }
const guardadas = () => JSON.parse(localStorage.getItem(CLAVE_FICHAS_OFF) ?? '[]') as { codigo: string }[]

beforeEach(() => {
  const m = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
})
afterEach(() => { vi.unstubAllGlobals(); fetchRinde.mockReset() })

describe('cacheFichasOff', () => {
  it('devuelve la ficha del mismo código y vence a los 30 días', () => {
    guardarFichaOff(CODIGO, ficha, 1_000)
    expect(fichaOffEnCache(CODIGO, 1_000 + VIGENCIA_OFF_MS)).toEqual(ficha)
    expect(fichaOffEnCache(CODIGO, 1_001 + VIGENCIA_OFF_MS)).toBeNull()
    expect(fichaOffEnCache('7861000000024', 1_000)).toBeNull()
  })
  it('descarta fechas futuras', () => {
    guardarFichaOff(CODIGO, ficha, 5_000)
    expect(fichaOffEnCache(CODIGO, 4_000)).toBeNull()
  })
  it('conserva como máximo 200, las más recientes y sin repetir código', () => {
    for (let i = 0; i < MAX_FICHAS_OFF + 5; i++) guardarFichaOff(String(7_861_000_000_000 + i), ficha, i)
    guardarFichaOff('7861000000204', { ...ficha, cantidad: 500 }, 1_000)
    expect(guardadas()).toHaveLength(MAX_FICHAS_OFF)
    expect(guardadas().filter((e) => e.codigo === '7861000000204')).toHaveLength(1)
    expect(fichaOffEnCache('7861000000204', 1_000)?.cantidad).toBe(500)
    expect(fichaOffEnCache('7861000000000', 1_000)).toBeNull()
  })
  it('ignora lo manipulado sin perder las fichas válidas', () => {
    localStorage.setItem(CLAVE_FICHAS_OFF, JSON.stringify([{ codigo: 'x', fecha: 1, ficha }, { codigo: CODIGO, fecha: 1, ficha }]))
    expect(fichaOffEnCache(CODIGO, 2)).toEqual(ficha)
    localStorage.setItem(CLAVE_FICHAS_OFF, '{roto')
    expect(fichaOffEnCache(CODIGO, 2)).toBeNull()
  })
})

describe('buscarEnOpenFoodFacts con caché', () => {
  it('la segunda vez responde sin señal y sin pedir nada a la red', async () => {
    const product = { product_name_es: 'Fideo de prueba', product_quantity: 400, product_quantity_unit: 'g' }
    fetchRinde.mockResolvedValueOnce(new Response(JSON.stringify({ status: 1, product })))
    await expect(buscarEnOpenFoodFacts(CODIGO)).resolves.toEqual(ficha)
    vi.stubGlobal('navigator', { onLine: false })
    await expect(buscarEnOpenFoodFacts(CODIGO)).resolves.toEqual(ficha)
    expect(fetchRinde).toHaveBeenCalledTimes(1)
  })
  it('no guarda los códigos sin ficha: se vuelven a consultar', async () => {
    fetchRinde.mockResolvedValue(new Response('{"status":0}', { status: 404 }))
    await buscarEnOpenFoodFacts(CODIGO)
    await buscarEnOpenFoodFacts(CODIGO)
    expect(fetchRinde).toHaveBeenCalledTimes(2)
    expect(guardadas()).toHaveLength(0)
  })
})
