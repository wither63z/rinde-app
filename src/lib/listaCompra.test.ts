import { describe, expect, it } from 'vitest'
import { ajustesDesde, evaluarConAjustes } from './ajustesProducto'
import {
  agregarItem, cambiarPrecio, estadoPresupuesto, fijarPresupuesto, itemDesdeDuelo, LISTA_VACIA, quitarItem,
} from './listaCompra'
import { exportarTexto, importarTexto } from './listaTexto'

// Datos 100 % ficticios.
const base = agregarItem(
  agregarItem(fijarPresupuesto(LISTA_VACIA, 10), { nombre: 'Arroz demo 1 kg', precio: 1.2, ahorro: 0.3, ciudad: 'Azogues', local: 'mercado', marca: 'solo_efectivo' }, 'a'),
  { nombre: 'Aceite ficticio', precio: 3.5, ahorro: 0 }, 'b',
)

describe('listaCompra', () => {
  it('suma gasto y ahorro y calcula el nivel frente al tope', () => {
    expect(estadoPresupuesto(base)).toMatchObject({ gasto: 4.7, ahorro: 0.3, restante: 5.3, nivel: 'normal' })
    expect(estadoPresupuesto(fijarPresupuesto(base, 5)).nivel).toBe('cerca')
    expect(estadoPresupuesto(fijarPresupuesto(base, 4)).nivel).toBe('excedido')
    expect(estadoPresupuesto(fijarPresupuesto(base, 0)).nivel).toBe('sin_tope')
    expect(quitarItem(base, 'a').items.map((i) => i.id)).toEqual(['b'])
  })

  it('quita emojis del nombre al agregar', () => {
    const l = agregarItem(LISTA_VACIA, { nombre: 'Pan \u{1F35E} demo', precio: 1, ahorro: 0 }, 'x')
    expect(l.items[0]?.nombre).toBe('Pan demo')
  })

  it('suma el ganador de un duelo con su ahorro frente al descartado', () => {
    const ev = evaluarConAjustes(
      { A: { product_name: 'Leche demo', price: 1, quantity: 1000 }, B: { product_name: 'Leche ficticia', price: 0.6, quantity: 500 } },
      { A: ajustesDesde('ml'), B: ajustesDesde('ml') },
    )
    if (!ev.ok) throw new Error('duelo inválido')
    expect(itemDesdeDuelo(ev)).toEqual({ nombre: 'Leche demo', precio: 1, ahorro: 0.2 })
  })

  it('exporta texto limpio y lo vuelve a importar', () => {
    const texto = exportarTexto(base)
    expect(texto).toBe([
      'Lista Rinde', 'Presupuesto: $10,00',
      '- [ ] Arroz demo 1 kg: $1,20 (Azogues, mercado, solo efectivo)', '- [ ] Aceite ficticio: $3,50',
      'Total: $4,70', 'Ahorro frente a lo descartado: $0,30',
    ].join('\n'))
    const r = importarTexto(texto, (n) => `i${n}`)
    expect(r.ok && r.lista.presupuesto).toBe(10)
    expect(r.ok && r.lista.items[0]).toEqual({ id: 'i0', nombre: 'Arroz demo 1 kg', precio: 1.2, ahorro: 0, ciudad: 'Azogues', local: 'mercado', marca: 'solo_efectivo' })
  })

  it('rechaza texto sin ítems', () => {
    expect(importarTexto('hola', String).ok).toBe(false)
  })
})

describe('cambiarPrecio: corregir lo pagado durante la compra', () => {
  const base = fijarPresupuesto(
    agregarItem(agregarItem(LISTA_VACIA, { nombre: 'Arroz ficticio 2 kg', precio: 2.4, ahorro: 0 }, 'a'), { nombre: 'Aceite ficticio 1 l', precio: 3, ahorro: 0 }, 'b'),
    10,
  )
  it('editar el precio actualiza gasto y saldo', () => {
    expect(estadoPresupuesto(base)).toMatchObject({ gasto: 5.4, restante: 4.6, nivel: 'normal' })
    const editada = cambiarPrecio(base, 'b', 2.75)
    expect(estadoPresupuesto(editada)).toMatchObject({ gasto: 5.15, restante: 4.85 })
  })
  it('volver al precio anterior deja el saldo igual que antes', () => {
    expect(estadoPresupuesto(cambiarPrecio(cambiarPrecio(base, 'b', 2.75), 'b', 3))).toEqual(estadoPresupuesto(base))
  })
  it('pasar el tope cambia el nivel y un valor inválido no toca la lista', () => {
    expect(estadoPresupuesto(cambiarPrecio(base, 'a', 7.5))).toMatchObject({ nivel: 'excedido', restante: -0.5 })
    expect(cambiarPrecio(base, 'a', -1)).toBe(base)
    expect(cambiarPrecio(base, 'a', Number.NaN)).toBe(base)
  })
})
