import { describe, expect, it } from 'vitest'
import { coincideLugar, frescura, insigniaNovedades } from './frescuraPrecio'

const AHORA = new Date('2026-03-20T15:00:00Z') // 10:00 en Ecuador

describe('frescura', () => {
  it('hoy, ayer y hace N días en hora de Ecuador', () => {
    expect(frescura('2026-03-20T13:00:00Z', AHORA)).toEqual({ texto: 'Hoy', dias: 0, vencido: false })
    expect(frescura('2026-03-20T04:00:00Z', AHORA).texto).toBe('Ayer') // 23:00 del 19 en Ecuador
    expect(frescura('2026-03-16T15:00:00Z', AHORA).texto).toBe('Hace 4 días')
  })
  it('vence después de 15 días, no el día 15', () => {
    expect(frescura('2026-03-05T15:00:00Z', AHORA)).toMatchObject({ dias: 15, vencido: false })
    expect(frescura('2026-03-04T15:00:00Z', AHORA)).toMatchObject({ dias: 16, vencido: true })
  })
  it('fecha rota o futura no se marca como vencida', () => {
    expect(frescura('ayer', AHORA)).toEqual({ texto: 'Fecha desconocida', dias: null, vencido: false })
    expect(frescura('2026-03-25T00:00:00Z', AHORA).texto).toBe('Hoy')
  })
})

describe('insigniaNovedades', () => {
  const fechas = Array.from({ length: 12 }, (_, i) => `2026-03-${String(i + 1).padStart(2, '0')}T12:00:00Z`)
  it('cuenta lo posterior a la última visita', () => {
    expect(insigniaNovedades(fechas, '2026-03-10T00:00:00Z')).toBe('3')
    expect(insigniaNovedades(fechas, null)).toBe('+9')
    expect(insigniaNovedades(fechas, '2026-04-01T00:00:00Z')).toBeNull()
  })
})

describe('coincideLugar', () => {
  const texto = 'Arroz Demo 2 kg · Supermercado Demo Cuenca · el precio subió'
  it('filtra por producto, ciudad y tipo de local sin tildes', () => {
    expect(coincideLugar(texto, { producto: 'arroz', ciudad: 'Cuenca', local: 'supermercado' })).toBe(true)
    expect(coincideLugar(texto, { ciudad: 'Quito' })).toBe(false)
    expect(coincideLugar(texto, { local: 'mercado' })).toBe(false)
    expect(coincideLugar('Café en la Tienda del barrio, Loja', { producto: 'cafe', local: 'tienda_barrio' })).toBe(true)
  })
  it('sin filtros todo coincide', () => {
    expect(coincideLugar(texto, {})).toBe(true)
  })
  it('perdona errores de tecleo en producto y ciudad', () => {
    expect(coincideLugar(texto, { producto: 'arros demo', ciudad: 'Cuemca' })).toBe(true)
    expect(coincideLugar(texto, { producto: 'fideo' })).toBe(false)
  })
  it('una ciudad bien escrita no se confunde con una palabra parecida', () => {
    expect(coincideLugar('Arroz Demo · la cuenta salió más cara', { ciudad: 'Cuenca' })).toBe(false)
  })
  it('«pan» no encuentra «champán»', () => expect(coincideLugar('Champán Demo', { producto: 'pan' })).toBe(false))
})
