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
