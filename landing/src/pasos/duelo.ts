import { evaluarDuelo } from '../../../src/lib/evaluarDuelo'
import { IVA_INCLUIDO, SIN_PROMO } from '../../../src/lib/promosIva'

export const ARROZ = {
  A: { product_name: 'Arroz 5 lb', price: 3.2, quantity: 5, unidad: 'lb' },
  B: { product_name: 'Arroz 2 kg', price: 3, quantity: 2, unidad: 'kg' },
} as const

/** Libras contra kilos, con productos ficticios. El veredicto sale del motor de la app. */
export const DUELO = evaluarDuelo({
  productoA: ARROZ.A, productoB: ARROZ.B,
  promo: { A: SIN_PROMO, B: SIN_PROMO }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO },
  historial: { scans: [], alertas: [] },
})

/** Dos jugos ficticios de la portada: el envase grande cuesta más por la misma cantidad. */
export const JUGOS = {
  A: { product_name: 'Jugo 1 L', price: 1.8, quantity: 1, unidad: 'l' },
  B: { product_name: 'Jugo 2 L', price: 3.9, quantity: 2, unidad: 'l' },
} as const

export const DUELO_JUGOS = evaluarDuelo({
  productoA: JUGOS.A, productoB: JUGOS.B,
  promo: { A: SIN_PROMO, B: SIN_PROMO }, iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO },
  historial: { scans: [], alertas: [] },
})
