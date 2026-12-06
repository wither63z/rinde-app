import { describe, expect, it } from 'vitest'
import { ajustarDimensiones } from '../../lib/imagen'
import { mensajeDeError } from '../../services/geminiRinde'
import { aEstado, extraerParciales, motivoSinIa } from './useDuelScan'

describe('ajustarDimensiones', () => {
  it('reduce el lado mayor a 1024 manteniendo proporción y no agranda', () => {
    expect(ajustarDimensiones(4000, 3000)).toEqual({ ancho: 1024, alto: 768 })
    expect(ajustarDimensiones(3000, 4000)).toEqual({ ancho: 768, alto: 1024 })
    expect(ajustarDimensiones(800, 600)).toEqual({ ancho: 800, alto: 600 })
  })
})

describe('motivoSinIa', () => {
  it('prioriza la falta de red y luego la falta de clave', () => {
    expect(motivoSinIa(false, true)).toMatch(/Sin conexión/)
    expect(motivoSinIa(true, false)).toMatch(/Gemini no está configurado/)
    expect(motivoSinIa(true, true)).toBeNull()
  })
})

describe('extraerParciales', () => {
  it('rescata solo campos válidos para prellenar el ajuste manual', () => {
    const raw = JSON.stringify({
      products: [
        { product_name: 'Arroz Demo', price: 'dos', quantity: 2000, unit: 'kg' },
        { product_name: 'Arroz Demo 5 kg', price: 5.6, quantity: 5000, unit: 'g', extra: 1 },
      ],
    })
    expect(extraerParciales(raw)).toEqual([
      { product_name: 'Arroz Demo', quantity: 2000 },
      { product_name: 'Arroz Demo 5 kg', price: 5.6, quantity: 5000, unit: 'g' },
    ])
    expect(extraerParciales('no json')).toEqual([])
  })
})

describe('aEstado', () => {
  it('convierte salida inválida en fallo con parciales', () => {
    const e = aEstado({ status: 'invalid_ai_output', issues: ['x'], raw: '{"products":[{"price":3}]}' })
    expect(e).toMatchObject({ fase: 'fallo', parciales: [{ price: 3 }] })
  })
})

describe('sesión para Gemini', () => {
  it('conserva la indicación de inicio de sesión al mostrar el ajuste manual', () => {
    const e = aEstado({ status: 'error', message: 'Inicio requerido', requiresSignIn: true })
    expect(e).toMatchObject({ fase: 'fallo', parciales: [], requiresSignIn: true })
  })
})

describe('mensajeDeError', () => {
  it('traduce cupo agotado y clave inválida', () => {
    expect(mensajeDeError(new Error('got status: 429 RESOURCE_EXHAUSTED'))).toMatch(/cupo/)
    expect(mensajeDeError(new Error('API key not valid'))).toMatch(/clave/)
  })
})
