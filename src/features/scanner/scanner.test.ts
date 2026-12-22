import { describe, expect, it } from 'vitest'
import { ajustarDimensiones } from '../../lib/imagen'
import { mensajeDeError } from '../../services/geminiRinde'
import { leerCupo, mensajeHttp } from '../../services/mensajesLectura'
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
    expect(motivoSinIa(false, true)).toMatch(/Sin internet/)
    expect(motivoSinIa(true, false)).toMatch(/no lee fotos/)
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

describe('mensajeHttp', () => {
  it('el límite personal por hora no ofrece reintentar; la saturación sí', () => {
    expect(mensajeHttp(429, true, 0)).toEqual({ mensaje: expect.stringMatching(/de esta hora/), reintentable: false })
    expect(mensajeHttp(429, true, null)).toEqual({ mensaje: expect.stringMatching(/muchas lecturas/), reintentable: true })
  })
  it('un 500 o 503 es del servicio, no de la luz de la foto', () => {
    for (const s of [500, 502, 503]) expect(mensajeHttp(s, true, null)).toEqual({ mensaje: expect.stringMatching(/no responde ahora/), reintentable: true })
  })
  it('sin sesión pide iniciarla y recuerda que a mano funciona sin cuenta', () => {
    expect(mensajeHttp(401, true, null).mensaje).toMatch(/iniciar sesión.*sin cuenta/)
  })
  it('todo mensaje deja la salida a mano y ninguno habla de claves', () => {
    for (const s of [400, 401, 403, 413, 429, 500, 418]) {
      expect(mensajeHttp(s, true, null).mensaje).toMatch(/a mano/)
      expect(mensajeHttp(s, true, null).mensaje).not.toMatch(/clave|Gemini|API/i)
    }
  })
  it('lee la cabecera de cupo solo si es un número', () => {
    expect(leerCupo('0')).toBe(0)
    expect(leerCupo('12')).toBe(12)
    expect(leerCupo(null)).toBeNull()
    expect(leerCupo('muchas')).toBeNull()
  })
})
