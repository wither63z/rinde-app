import { describe, expect, it } from 'vitest'
import { aUnidadBase, esUnidadLocal, sonComparables, unidadBase, UNIDADES_LOCALES } from './unidadesEcuador'

describe('aUnidadBase', () => {
  it.each([
    ['g', 250, 250, 'g'],
    ['kg', 2, 2000, 'g'],
    ['lb', 1, 453.59237, 'g'],
    ['oz', 2, 56.699, 'g'],
    ['arroba', 1, 11339.809, 'g'],
    ['quintal', 1, 45359.237, 'g'],
    ['ml', 500, 500, 'ml'],
    ['l', 1.5, 1500, 'ml'],
    ['galon', 1, 3785.41, 'ml'],
    ['unidades', 12, 12, 'unidades'],
    ['usos', 40, 40, 'usos'],
  ] as const)('%s × %d → %d %s', (unidad, cantidad, esperado, base) => {
    const r = aUnidadBase(cantidad, unidad)
    expect(r?.unit).toBe(base)
    expect(r?.cantidad).toBeCloseTo(esperado, 6)
  })

  it('un quintal son 100 libras y una arroba 25 libras', () => {
    const lb = aUnidadBase(1, 'lb')?.cantidad ?? 0
    expect(aUnidadBase(1, 'quintal')?.cantidad).toBeCloseTo(100 * lb, 6)
    expect(aUnidadBase(1, 'arroba')?.cantidad).toBeCloseTo(25 * lb, 2)
  })

  it('rechaza cantidades no válidas', () => {
    expect(aUnidadBase(0, 'kg')).toBeNull()
    expect(aUnidadBase(-1, 'l')).toBeNull()
    expect(aUnidadBase(Number.NaN, 'g')).toBeNull()
  })
})

describe('comparabilidad', () => {
  it('masa con masa y volumen con volumen; nunca entre familias', () => {
    expect(sonComparables('lb', 'kg')).toBe(true)
    expect(sonComparables('galon', 'ml')).toBe(true)
    expect(sonComparables('kg', 'l')).toBe(false)
    expect(sonComparables('unidades', 'usos')).toBe(false)
  })

  it('cada unidad local tiene base y se reconoce', () => {
    for (const u of UNIDADES_LOCALES) {
      expect(esUnidadLocal(u)).toBe(true)
      expect(['g', 'ml', 'unidades', 'usos']).toContain(unidadBase(u))
    }
    expect(esUnidadLocal('tonelada')).toBe(false)
  })
})
