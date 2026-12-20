import { describe, expect, it } from 'vitest'
import type { NotaBoletin } from '../schemas/boletin.schemas'
import { MAX_VISTOS, claveNota, ordenarPorNovedad, registrarVistos, tramo } from './rotarBoletin'

const nota = (n: number): NotaBoletin => ({
  id: `r${n}`, titulo: `Titular ficticio ${n}`, resumen: 'Resumen de prueba para la nota.', tema: 'precios',
  fuente: { nombre: 'medio.ec', url: `https://medio.ec/${n}` },
})

describe('rotarBoletin', () => {
  it('pone primero las notas que no se han visto', () => {
    const r = ordenarPorNovedad([nota(1), nota(2), nota(3)], ['https://medio.ec/1'])
    expect(r.map(claveNota)).toEqual(['https://medio.ec/2', 'https://medio.ec/3', 'https://medio.ec/1'])
  })

  it('tramo rota y vuelve al inicio', () => {
    expect(tramo([1, 2, 3, 4, 5, 6], 4, 4)).toEqual([5, 6, 1, 2])
    expect(tramo([1, 2], 1, 4)).toEqual([1, 2])
  })

  it('registrarVistos no repite y guarda máximo 50', () => {
    const muchas = Array.from({ length: 60 }, (_, i) => `k${i}`)
    const r = registrarVistos(muchas, ['k5', 'nueva'])
    expect(r[0]).toBe('k5')
    expect(r[1]).toBe('nueva')
    expect(r).toHaveLength(MAX_VISTOS)
  })
})
