import { expect, it, vi } from 'vitest'
import { actualizarCodigosDesdeDuelo, CLAVE_CODIGOS, leerCodigos } from './codigosLocales'

it('un duelo solo refresca la presentación que coincide con el registro', () => {
  const anterior = '2026-04-01T12:00:00Z'
  const registro = { nombre: 'Avena', nombreNormalizado: 'avena', unidad: 'g', fecha: anterior }
  const pequeno = { ...registro, codigo: '96385074', cantidad: 250, ultimoPrecio: 1.15 }
  const grande = { ...registro, codigo: '7861234567898', cantidad: 500, ultimoPrecio: 2.1 }
  const claves = new Map([[CLAVE_CODIGOS, JSON.stringify([pequeno, grande])]])
  vi.stubGlobal('localStorage', { getItem: (k: string) => claves.get(k), setItem: (k: string, v: string) => claves.set(k, v) })
  try {
    const visto = new Date('2026-05-10T12:00:00Z')
    const avena = { product_name: 'AVÉNA', price: 2.65, quantity: 500, unit: 'g' } as const
    expect(actualizarCodigosDesdeDuelo({
      product_a: avena, product_b: { ...avena, product_name: 'Otra avena' },
      source: 'manual', unit: 'g', winner: 'A', savings_percent: 5,
    }, visto)).toBe(1)
    expect(leerCodigos()).toEqual([pequeno, { ...grande, ultimoPrecio: 2.65, fecha: visto.toISOString() }])
  } finally {
    vi.unstubAllGlobals()
  }
})
