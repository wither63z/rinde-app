import { describe, expect, it } from 'vitest'
import { AYUDA_RINDE } from '../data/ayudaRinde'
import { buscarAyuda } from './buscarAyuda'

describe('buscarAyuda', () => {
  it('vacío devuelve todas las preguntas', () => expect(buscarAyuda('  ', AYUDA_RINDE)).toHaveLength(AYUDA_RINDE.length))
  it('encuentra por palabra clave sin tildes', () => expect(buscarAyuda('Promoción 2x1', AYUDA_RINDE)[0]?.id).toBe('promo'))
  it('IVA lleva a la pregunta del impuesto', () => expect(buscarAyuda('iva', AYUDA_RINDE)[0]?.id).toBe('iva'))
  it('sin coincidencias devuelve vacío', () => expect(buscarAyuda('fútbol', AYUDA_RINDE)).toEqual([]))
})
