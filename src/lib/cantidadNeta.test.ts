import { describe, expect, it } from 'vitest'
import { leerCantidadTexto, normalizarCantidad } from './cantidadNeta'

describe('cantidadNeta', () => {
  it('convierte a g, ml o unidades', () => {
    expect(normalizarCantidad(1, 'kg')).toEqual({ cantidad: 1000, unidad: 'g' })
    expect(normalizarCantidad('1,5', 'L')).toEqual({ cantidad: 1500, unidad: 'ml' })
    expect(normalizarCantidad(33, 'cl')).toEqual({ cantidad: 330, unidad: 'ml' })
    expect(normalizarCantidad(6, 'unidades')).toEqual({ cantidad: 6, unidad: 'unidades' })
  })

  it('rechaza unidades desconocidas y números no positivos', () => {
    expect(normalizarCantidad(5, 'cajas')).toBeNull()
    expect(normalizarCantidad(0, 'g')).toBeNull()
    expect(normalizarCantidad(undefined, 'g')).toBeNull()
    expect(normalizarCantidad('abc', 'g')).toBeNull()
  })

  it('lee texto libre y multiplica paquetes', () => {
    expect(leerCantidadTexto('500 g')).toEqual({ cantidad: 500, unidad: 'g' })
    expect(leerCantidadTexto('Contenido 2 kg')).toEqual({ cantidad: 2000, unidad: 'g' })
    expect(leerCantidadTexto('6 x 330 ml')).toEqual({ cantidad: 1980, unidad: 'ml' })
    expect(leerCantidadTexto('')).toBeNull()
    expect(leerCantidadTexto('tamaño familiar')).toBeNull()
  })
})
