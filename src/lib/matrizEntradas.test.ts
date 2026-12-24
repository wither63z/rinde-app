import { describe, expect, it } from 'vitest'
import { leerCantidadSegunUnidad, leerMonto } from './decimal'
import { evaluarDuelo } from './evaluarDuelo'
import type { DueloEvaluado } from './motor.types'
import { IVA_INCLUIDO, SIN_PROMO, type ConfigIva, type Promo } from './promosIva'
import type { UnidadLocal } from './unidadesEcuador'

/**
 * Matriz de entradas como las escribe una persona (texto con coma o punto) hasta el veredicto.
 * Cada fila lleva el resultado calculado a mano en el comentario. Datos 100 % ficticios.
 */
interface Lado { precio: string; cantidad: string; unidad: UnidadLocal; promo?: Promo; iva?: ConfigIva; descuento?: number }

function duelo(a: Lado, b: Lado): DueloEvaluado {
  const producto = (l: Lado, n: string) => ({
    product_name: `Demo ${n}`, price: leerMonto(l.precio), quantity: leerCantidadSegunUnidad(l.cantidad, l.unidad), unidad: l.unidad, descuentoPercent: l.descuento,
  })
  const r = evaluarDuelo({
    productoA: producto(a, 'A'), productoB: producto(b, 'B'),
    promo: { A: a.promo ?? SIN_PROMO, B: b.promo ?? SIN_PROMO }, iva: { A: a.iva ?? IVA_INCLUIDO, B: b.iva ?? IVA_INCLUIDO },
    historial: { scans: [], alertas: [] },
  })
  if (!r.ok) throw new Error(r.mensaje)
  return r
}

const SIN_IVA: ConfigIva = { tasa: 15, incluido: false }

describe('matriz de entradas reales', () => {
  it.each<[string, Lado, Lado, 'A' | 'B' | 'empate', number]>([
    // 2,50/500 g = 0,005 frente a 4.40/1 kg = 0,0044 → B, 12 %.
    ['g con coma frente a kg con punto', { precio: '2,50', cantidad: '500', unidad: 'g' }, { precio: '4.40', cantidad: '1', unidad: 'kg' }, 'B', 12],
    // 1,5 kg a 3,00 = 0,002 frente a 750 g a 1,80 = 0,0024 → A, 16,67 %.
    ['kg con decimales frente a g', { precio: '3,00', cantidad: '1,5', unidad: 'kg' }, { precio: '1.80', cantidad: '750', unidad: 'g' }, 'A', 16.6667],
    // 1,5 L a 1,20 = 0,0008 frente a 500 ml a 0,50 = 0,001 → A, 20 %.
    ['L con coma frente a ml', { precio: '1,20', cantidad: '1,5', unidad: 'l' }, { precio: '0,50', cantidad: '500', unidad: 'ml' }, 'A', 20],
    // 12 unidades a 3,60 = 0,30 frente a 30 unidades a 8,40 = 0,28 → B, 6,67 %.
    ['unidades', { precio: '3,60', cantidad: '12', unidad: 'unidades' }, { precio: '8,40', cantidad: '30', unidad: 'unidades' }, 'B', 6.6667],
    // Detergente por lavadas: 40 lavadas a 9,99 = 0,24975 frente a 25 lavadas a 5,99 = 0,2396 → B, 4,06 %.
    ['lavadas (usos)', { precio: '9,99', cantidad: '40', unidad: 'usos' }, { precio: '5.99', cantidad: '25', unidad: 'usos' }, 'B', 4.0640],
    // 2×1 de 1,99/400 g: 1,99/800 g = 0,0024875 frente a 3,50/1 kg = 0,0035 → A, 28,93 %.
    ['2×1 frente a envase grande', { precio: '1,99', cantidad: '400', unidad: 'g', promo: { tipo: '2x1' } }, { precio: '3,50', cantidad: '1', unidad: 'kg' }, 'A', 28.9286],
    // Sin IVA en el cartel: 1,00 × 1,15 / 100 g = 0,0115 frente a 1,15 con IVA / 100 g = 0,0115 → empate.
    ['IVA sumado frente a IVA incluido', { precio: '1,00', cantidad: '100', unidad: 'g', iva: SIN_IVA }, { precio: '1,15', cantidad: '100', unidad: 'g' }, 'empate', 0],
    // 10 % de afiliado: 2,00 × 0,9 / 500 = 0,0036 frente a 1,85/500 = 0,0037 → A, 2,70 %.
    ['descuento de afiliado', { precio: '2,00', cantidad: '500', unidad: 'g', descuento: 10 }, { precio: '1,85', cantidad: '500', unidad: 'g' }, 'A', 2.7027],
    // Lleva 3 por 5,00 de 250 ml: 5/750 = 0,00667 frente a 1 L a 6,00 = 0,006 → B, 10 %.
    ['lleva N por $X frente a 1 L', { precio: '1,99', cantidad: '250', unidad: 'ml', promo: { tipo: 'lleva_n_por_x', n: 3, precioTotal: 5 } }, { precio: '6', cantidad: '1', unidad: 'l' }, 'B', 10],
    // Diferencia muy pequeña: 1,00/1000 g frente a 1,01/1010 g son iguales; 1,00 frente a 1,01 por lo mismo no.
    ['diferencia exacta de redondeo', { precio: '1,00', cantidad: '1000', unidad: 'g' }, { precio: '1,01', cantidad: '1010', unidad: 'g' }, 'empate', 0],
    ['un centavo por 1 kg', { precio: '1,00', cantidad: '1', unidad: 'kg' }, { precio: '1,01', cantidad: '1000', unidad: 'g' }, 'A', 0.9901],
  ])('%s', (_, a, b, ganador, ahorro) => {
    const r = duelo(a, b)
    expect(r.ganador).toBe(ganador)
    expect(r.ahorroPercent).toBeCloseTo(ahorro, 3)
  })

  it('coma y punto dan el mismo veredicto', () => {
    const con = (sep: string) => duelo({ precio: `2${sep}35`, cantidad: `1${sep}25`, unidad: 'kg' }, { precio: `1${sep}05`, cantidad: '500', unidad: 'g' })
    const [coma, punto] = [con(','), con('.')]
    expect(coma.ganador).toBe(punto.ganador)
    expect(coma.ahorroPercent).toBe(punto.ahorroPercent)
  })

  it('una entrada ambigua no llega al motor como un número inventado', () => {
    expect(leerMonto('1.000')).toBeNaN()
    expect(leerCantidadSegunUnidad('1,250', 'unidades')).toBeNaN()
    const r = evaluarDuelo({
      productoA: { product_name: 'Demo', price: leerMonto('2,5.0'), quantity: 500, unidad: 'g' }, productoB: { product_name: 'Demo B', price: 1, quantity: 500, unidad: 'g' },
      promo: { A: SIN_PROMO, B: SIN_PROMO }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO }, historial: { scans: [], alertas: [] },
    })
    expect(r).toMatchObject({ ok: false, motivo: 'datos_invalidos' })
  })
})
