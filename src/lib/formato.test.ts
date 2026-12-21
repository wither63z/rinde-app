import { describe, expect, it } from 'vitest'
import { CASOS_DEMO } from '../../landing/src/casosDemo'
import { CATEGORIES, UNITS } from '../schemas/rinde.schemas'
import { costoComparable } from './costoComparable'
import { CATEGORIA, UNIDAD_SINGULAR } from './etiquetas'
import { costoUnitario, dinero, numero } from './formato'

const limpio = (s: string) => s.replace(/\s/g, '')

describe('formato es-EC', () => {
  it('usa coma decimal y símbolo $', () => {
    expect(limpio(dinero(4.5))).toBe('$4,50')
    expect(limpio(dinero(1234.5))).toBe('$1.234,50')
    expect(limpio(costoUnitario(0.225))).toBe('$0,225')
    expect(limpio(costoUnitario(1.5))).toBe('$1,50')
    expect(numero(2.5)).toBe('2,5')
  })

  it('el costo que redondea a un dólar no lleva tres decimales', () => {
    expect(limpio(costoUnitario(0.999))).toBe('$0,999')
    expect(limpio(costoUnitario(0.9996))).toBe('$1,00')
  })

  it('el costo por unidad va en singular', () => {
    expect(UNITS.map((u) => UNIDAD_SINGULAR[u])).toEqual(['g', 'ml', 'unidad', 'uso'])
    const { valor, por } = costoComparable(4.5 / 20, 'usos')
    expect(`${limpio(costoUnitario(valor))} / ${por}`).toBe('$0,225 / uso')
  })

  it('cada categoría tiene su etiqueta con tilde y sin guiones bajos', () => {
    expect(CATEGORIES.map((c) => CATEGORIA[c])).toEqual(['Limpieza', 'Despensa', 'Ferretería', 'Cuidado personal', 'Otro'])
  })

  it('la demo de la landing muestra los mismos formatos', () => {
    const textos = CASOS_DEMO.flatMap((c) => c.lados.map((l) => `${limpio(dinero(l.precio))} · ${limpio(costoUnitario(l.porUnidad))} por ${c.unidad}`))
    // Los dos primeros casos son fijos; la landing puede sumar otros, siempre con el mismo formato.
    expect(textos.slice(0, 4)).toEqual([
      '$4,50 · $0,225 por lavada', '$8,75 · $0,250 por lavada',
      '$2,10 · $0,467 por cada 100 g', '$2,10 · $0,525 por cada 100 g',
    ])
    for (const t of textos) expect(t).toMatch(/^\$\d+,\d{2} · \$\d+,\d{3} por /)
    expect(CASOS_DEMO.map((c) => `${c.titular} ${c.motivo}`).join(' ')).not.toMatch(/\d\.\d/)
  })
})
