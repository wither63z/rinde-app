import { describe, expect, it } from 'vitest'
import type { ListaCompra } from '../schemas/listaCompra.schemas'
import { FIRMA } from './tarjetaCompartir'
import { contenidoLista, dibujarReciboLista, MAX_ITEMS_RECIBO, textoRecibo } from './tarjetaLista'

const item = (n: number, extra = {}) => ({ id: `${n}`, nombre: `Producto ficticio ${n}`, precio: 1.5, ahorro: 0.25, ...extra })
const lista = (items: ListaCompra['items']): ListaCompra => ({ version: 1, presupuesto: 20, items })
/** El formato de moneda puede usar un espacio especial según la versión de ICU. */
const limpio = (t: string) => t.replace(/\s/g, ' ')

function dibujar(l: ListaCompra) {
  const textos: { t: string; x: number; y: number; color: unknown }[] = []
  const cajas: { color: unknown; r: number[] }[] = []
  const ctx = {
    fillStyle: '' as unknown, font: '', textAlign: 'left' as CanvasTextAlign,
    fillRect: (...r: number[]) => void cajas.push({ color: ctx.fillStyle, r }),
    fillText: (t: string, x: number, y: number) => void textos.push({ t: limpio(t), x, y, color: ctx.fillStyle }),
  }
  dibujarReciboLista(ctx, l)
  return { textos, cajas }
}

describe('recibo de la lista', () => {
  it('separa lo gastado de lo que falta', () => {
    const c = contenidoLista(lista([item(1, { pagado: 1.8 }), item(2), item(3, { pagado: 0.1 })]))
    expect(c).toMatchObject({ gastado: 1.9, pendiente: 1.5, ahorro: 0.75, comprados: 2, total: 3, otros: 0 })
    expect(c.items.map((i) => [limpio(i.precio), i.comprado])).toEqual([['$1,80', true], ['$1,50', false], ['$0,10', true]])
  })

  it('muestra los primeros productos, cuenta el resto y acorta nombres', () => {
    const c = contenidoLista(lista([item(0, { nombre: 'Nombre ficticio larguísimo que no cabe en la tarjeta' }), ...Array.from({ length: 7 }, (_, n) => item(n + 1))]))
    expect(c.items).toHaveLength(MAX_ITEMS_RECIBO)
    expect(c.otros).toBe(3)
    expect(c.items[0]?.nombre.length).toBeLessThanOrEqual(34)
  })

  it('dibuja con los colores de marca, la firma y todo dentro de 800 x 500', () => {
    const { textos, cajas } = dibujar(lista(Array.from({ length: 8 }, (_, n) => item(n))))
    expect(cajas[0]).toEqual({ color: '#edf1ee', r: [0, 0, 800, 500] })
    expect(new Set(cajas.map((c) => c.color))).toEqual(new Set(['#edf1ee', '#0a7a3d', '#ffd43b', '#13233f']))
    expect(textos.find((x) => x.t === FIRMA)?.color).toBe('#ffd43b')
    expect(textos.map((x) => x.t)).toEqual(expect.arrayContaining(['Gastado', 'Falta comprar', '$12,00', 'Ahorro', '$2,00', 'y 3 más']))
    expect(textos.every(({ x, y }) => x >= 0 && x <= 800 && y > 0 && y < 500)).toBe(true)
  })

  it('una lista vacía también produce un recibo', () => {
    expect(dibujar(lista([])).textos.map((x) => x.t)).toContain('La lista está vacía.')
  })

  it('el texto alterno trae los mismos totales', () => {
    expect(limpio(textoRecibo(lista([item(1, { pagado: 2 }), item(2, { ahorro: 0 })]))))
      .toBe(`Mi lista de compras: 1 de 2 comprados. Gastado: $2,00. Falta: $1,50. Ahorro: $0,25. ${FIRMA}.`)
  })
})
