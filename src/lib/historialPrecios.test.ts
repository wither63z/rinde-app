import { describe, expect, it } from 'vitest'
import type { HistorialProducto, PuntoPrecio } from '../schemas/historialPrecios.schemas'
import { agregarPrecio, buscarHistorial, clasificarPrecio, resumirPrecios, type PrecioVisto } from './historialPrecios'

const cafe: PrecioVisto = { nombre: 'Café Demo', unidad: 'g', precio: 5, cantidad: 500 }
const dia = (n: number) => new Date(Date.UTC(2026, 0, n, 15))
const puntos = (...unitarios: number[]): PuntoPrecio[] =>
  unitarios.map((u, i) => ({ precioUnitario: u, precio: u * 100, cantidad: 100, fecha: dia(i + 1).toISOString() }))

describe('agregarPrecio', () => {
  it('calcula el costo por unidad y une el mismo producto sin tildes ni mayúsculas', () => {
    const h = agregarPrecio(agregarPrecio([], cafe, dia(1)), { ...cafe, nombre: ' CAFE demo ', precio: 6 }, dia(2))
    expect(h).toHaveLength(1)
    expect(h[0]).toMatchObject({ nombreNormalizado: 'cafe demo', nombre: 'CAFE demo' })
    expect(h[0]?.puntos.map((p) => p.precioUnitario)).toEqual([0.01, 0.012])
  })
  it('separa por unidad: 500 g no se mezclan con 500 ml', () => {
    const h = agregarPrecio(agregarPrecio([], cafe, dia(1)), { ...cafe, unidad: 'ml' }, dia(1))
    expect(h).toHaveLength(2)
    expect(buscarHistorial(h, 'cafe demo', 'usos')).toBeNull()
  })
  it('la misma visita no cuenta dos veces; otro día u otro local sí', () => {
    let h = agregarPrecio([], cafe, dia(1))
    h = agregarPrecio(h, cafe, new Date(dia(1).getTime() + 60_000))
    expect(h[0]?.puntos).toHaveLength(1)
    h = agregarPrecio(h, { ...cafe, local: 'Tienda Demo', ciudad: ' ' }, dia(1))
    h = agregarPrecio(h, cafe, dia(2))
    expect(h[0]?.puntos).toHaveLength(3)
    expect(h[0]?.puntos.find((p) => p.local)).toEqual(expect.not.objectContaining({ ciudad: expect.anything() }))
  })
  it('conserva los 12 precios más recientes y 300 productos', () => {
    let h: HistorialProducto[] = []
    for (let n = 1; n <= 15; n++) h = agregarPrecio(h, { ...cafe, precio: n }, dia(n))
    expect(h[0]?.puntos.map((p) => p.precio)).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    for (let n = 1; n <= 300; n++) h = agregarPrecio(h, { ...cafe, nombre: `Producto Demo ${n}` }, dia(20))
    expect(h).toHaveLength(300)
    expect(h[0]?.nombre).toBe('Producto Demo 300')
    expect(buscarHistorial(h, 'Café Demo', 'g')).toBeNull()
  })
  it('ignora datos no válidos y no modifica la lista recibida', () => {
    const base = agregarPrecio([], cafe, dia(1))
    for (const malo of [{ precio: 0 }, { precio: Number.NaN }, { cantidad: 0 }, { cantidad: Infinity }, { nombre: '  ' }]) {
      expect(agregarPrecio(base, { ...cafe, ...malo }, dia(2))).toEqual(base)
    }
    agregarPrecio(base, { ...cafe, precio: 9 }, dia(2))
    expect(base[0]?.puntos).toHaveLength(1)
  })
})

describe('resumirPrecios', () => {
  it('mínimo, promedio y máximo', () => {
    const r = resumirPrecios(puntos(1, 2, 6))
    expect(r).toEqual({ minimo: 1, promedio: 3, maximo: 6, puntos: 3 })
  })
  it('sin precios: null', () => expect(resumirPrecios([])).toBeNull())
})

describe('clasificarPrecio', () => {
  const anteriores = puntos(8, 10, 12)
  it.each([
    [7, 'minimo_historico', -30], [8, 'minimo_historico', -20], [9, 'bajo_promedio', -10],
    [9.5, 'normal', -5], [10, 'normal', 0], [10.5, 'normal', 5], [11, 'caro', 10],
  ] as const)('%d frente a un promedio de 10 → %s', (hoy, clasificacion, variacion) => {
    const r = clasificarPrecio(hoy, anteriores)
    expect(r?.clasificacion).toBe(clasificacion)
    expect(r?.variacionPorcentaje).toBeCloseTo(variacion, 9)
  })
  it('un precio que nunca cambió es normal, aunque iguale al mínimo', () => {
    expect(clasificarPrecio(0.3, puntos(0.1 + 0.2, 0.3, 0.3))?.clasificacion).toBe('normal')
    expect(clasificarPrecio(5, puntos(5))?.clasificacion).toBe('normal')
  })
  it('sin historial o con un dato no válido no opina', () => {
    expect(clasificarPrecio(1, [])).toBeNull()
    expect(clasificarPrecio(Number.NaN, anteriores)).toBeNull()
    expect(clasificarPrecio(0, anteriores)).toBeNull()
  })
})
