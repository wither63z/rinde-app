import { describe, expect, it } from 'vitest'
import { IDS_MODULO, MODULOS, moduloActivo, modulosActivos, type Modulo } from './featureRegistry'

describe('featureRegistry', () => {
  it('registra cada id una sola vez', () => {
    expect(MODULOS.map((m) => m.id).sort()).toEqual([...IDS_MODULO].sort())
  })

  it('filtra por pantalla, quita los apagados y ordena', () => {
    const registro: Modulo[] = [
      { id: 'pulso_percha', pantalla: 'escaner', titulo: 'Pulso', activo: true, orden: 2 },
      { id: 'tu_ahorro_real', pantalla: 'escaner', titulo: 'Ahorro', activo: true, orden: 1 },
      { id: 'casos_sin_internet', pantalla: 'escaner', titulo: 'Casos', activo: false, orden: 3 },
      { id: 'radar_resumen', pantalla: 'radar', titulo: 'Resumen', activo: true, orden: 1 },
    ]
    expect(modulosActivos('escaner', registro).map((m) => m.id)).toEqual(['tu_ahorro_real', 'pulso_percha'])
    expect(moduloActivo('casos_sin_internet', registro)).toBe(false)
    expect(moduloActivo('radar_resumen', registro)).toBe(true)
    expect(moduloActivo('radar_alertas', registro)).toBe(false)
  })
})
