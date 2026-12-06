import { describe, expect, it } from 'vitest'
import { calculateRealCost } from '../../lib/calculateRealCost'
import { asignarSlots, paraAjusteManual, revisarLectura } from './duelSlots'

const arroz = { product_name: 'Arroz Demo 1 kg', price: 1.2, quantity: 1000, unit: 'g' as const }
const arrozGrande = { product_name: 'Arroz Demo 5 kg', price: 5.6, quantity: 5000, unit: 'g' as const }

describe('asignarSlots', () => {
  it('una foto solo en B sigue siendo B al abrir el ajuste manual', () => {
    const s = asignarSlots({ A: false, B: true }, [arroz])
    expect(s).toEqual({ A: null, B: arroz })
    expect(paraAjusteManual(s)).toEqual([{}, arroz])
  })

  it('una sola foto con los dos productos los reparte A y B en orden', () => {
    expect(asignarSlots({ A: false, B: true }, [arroz, arrozGrande])).toEqual({ A: arroz, B: arrozGrande })
    expect(asignarSlots({ A: true, B: false }, [arroz, arrozGrande])).toEqual({ A: arroz, B: arrozGrande })
  })

  it('dos fotos y un solo producto leído: B queda vacío, no se inventa', () => {
    expect(asignarSlots({ A: true, B: true }, [arroz])).toEqual({ A: arroz, B: null })
  })
})

describe('revisarLectura', () => {
  it('respuesta parcial: indica producto y dato, conserva lo válido', () => {
    const s = asignarSlots({ A: true, B: true }, [arroz, { product_name: 'Arroz Demo 5 kg', quantity: 5000 }])
    const avisos = revisarLectura(s)
    expect(avisos).toHaveLength(1)
    expect(avisos[0]).toMatchObject({ slot: 'B', faltan: ['precio', 'unidad'], repetir: true })
    expect(paraAjusteManual(s)[1]).toEqual({ product_name: 'Arroz Demo 5 kg', quantity: 5000 })
  })

  it('producto sin leer pide repetir la foto de ese espacio', () => {
    const avisos = revisarLectura(asignarSlots({ A: true, B: true }, [arroz]))
    expect(avisos).toEqual([expect.objectContaining({ slot: 'B', faltan: [], repetir: true })])
  })

  it('unidades distintas: aviso concreto sin ofrecer repetir foto', () => {
    const b = { ...arrozGrande, quantity: 5, unit: 'unidades' as const }
    const avisos = revisarLectura({ A: arroz, B: b }, calculateRealCost(arroz, b))
    expect(avisos).toEqual([expect.objectContaining({ faltan: ['unidad'], repetir: false })])
    expect(avisos[0]?.mensaje).toMatch(/A en g, B en unidades/)
  })

  it('lectura completa y comparable: sin avisos', () => {
    expect(revisarLectura({ A: arroz, B: arrozGrande }, calculateRealCost(arroz, arrozGrande))).toEqual([])
  })
})
