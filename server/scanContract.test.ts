import { describe, expect, it } from 'vitest'
import { MAX_BASE64_CHARS, parseScanBody, providerStatusToHttp, sniffImageType } from './scanContract'

/** Firmas mínimas ficticias (no son fotos reales) codificadas en base64. */
const b64 = (bytes: number[], relleno = 16) => btoa(String.fromCharCode(...bytes, ...Array<number>(relleno).fill(0)))
const JPEG = b64([0xff, 0xd8, 0xff, 0xe0])
const PNG = b64([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const WEBP = b64([...'RIFF'].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 0], [...'WEBP'].map((c) => c.charCodeAt(0))))
const img = (base64: string, mimeType: string) => ({ base64, mimeType })

describe('parseScanBody: formatos', () => {
  it.each([
    ['JPEG', JPEG, 'image/jpeg'],
    ['PNG', PNG, 'image/png'],
    ['WebP', WEBP, 'image/webp'],
  ])('acepta %s con su firma real', (_n, base64, mime) => {
    expect(parseScanBody({ images: [img(base64, mime)] }).ok).toBe(true)
  })

  it('acepta dos fotos de tipos distintos', () => {
    expect(parseScanBody({ images: [img(JPEG, 'image/jpeg'), img(PNG, 'image/png')] }).ok).toBe(true)
  })

  it.each([
    ['PNG declarado como JPEG', PNG, 'image/jpeg'],
    ['JPEG declarado como WebP', JPEG, 'image/webp'],
    ['texto disfrazado de PNG', btoa('hola, no soy una imagen'), 'image/png'],
  ])('rechaza %s', (_n, base64, mime) => {
    expect(parseScanBody({ images: [img(base64, mime)] })).toEqual({ ok: false, error: 'El archivo no es una imagen JPEG, PNG o WebP válida.' })
  })

  it('rechaza tipos fuera de la lista (GIF, HEIC)', () => {
    expect(parseScanBody({ images: [img(JPEG, 'image/gif')] }).ok).toBe(false)
    expect(parseScanBody({ images: [img(JPEG, 'image/heic')] }).ok).toBe(false)
  })
})

describe('parseScanBody: tamaño y cantidad', () => {
  const invalido = { ok: false, error: 'Envía una o dos imágenes válidas.' }

  it('rechaza una foto por encima del límite', () => {
    const grande = JPEG + 'A'.repeat(MAX_BASE64_CHARS)
    expect(parseScanBody({ images: [img(grande, 'image/jpeg')] })).toEqual(invalido)
  })

  it.each([
    ['ninguna foto', []],
    ['tres fotos', [img(JPEG, 'image/jpeg'), img(JPEG, 'image/jpeg'), img(JPEG, 'image/jpeg')]],
  ])('rechaza %s', (_n, images) => {
    expect(parseScanBody({ images })).toEqual(invalido)
  })

  it.each([
    ['cuerpo vacío', undefined],
    ['sin images', {}],
    ['base64 inválido', { images: [img('%%%no-base64%%%', 'image/jpeg')] }],
  ])('rechaza %s', (_n, body) => {
    expect(parseScanBody(body)).toEqual(invalido)
  })
})

describe('providerStatusToHttp', () => {
  it('conserva 401/403/429 y oculta el resto como 502', () => {
    expect(providerStatusToHttp({ status: 429 })).toBe(429)
    expect(providerStatusToHttp({ status: 403 })).toBe(403)
    expect(providerStatusToHttp({ status: 500 })).toBe(502)
    expect(providerStatusToHttp(new Error('x'))).toBe(502)
  })
})

describe('sniffImageType', () => {
  it('reconoce JPEG, PNG y WebP por su firma', () => {
    expect(sniffImageType(JPEG)).toBe('image/jpeg')
    expect(sniffImageType(PNG)).toBe('image/png')
    expect(sniffImageType(btoa('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp')
    expect(sniffImageType(btoa('GIF89a......'))).toBeNull()
  })
})
