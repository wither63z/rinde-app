import type { DueloEvaluado } from './evaluarDuelo'
import type { ItemLista, ListaCompra, MarcaPago, NuevoItem, TipoLocal } from '../schemas/listaCompra.schemas'

export const LISTA_VACIA: ListaCompra = { version: 1, presupuesto: 0, items: [] }
/** Desde qué fracción del tope se avisa que estás cerca. */
export const UMBRAL_CERCA = 0.85

export const ETIQUETA_LOCAL: Record<TipoLocal, string> = {
  supermercado: 'supermercado', descuento: 'tienda de descuento', mercado: 'mercado', tienda_barrio: 'tienda de barrio',
}
export const ETIQUETA_MARCA: Record<MarcaPago, string> = { solo_efectivo: 'solo efectivo', requiere_afiliacion: 'requiere afiliación' }

export const redondear = (n: number) => Math.round(n * 100) / 100
export const sinEmojis = (t: string) => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim()

export function agregarItem(lista: ListaCompra, item: NuevoItem, id: string): ListaCompra {
  return { ...lista, items: [...lista.items, { ...item, id, nombre: sinEmojis(item.nombre) }] }
}
export function quitarItem(lista: ListaCompra, id: string): ListaCompra {
  return { ...lista, items: lista.items.filter((i) => i.id !== id) }
}
/** Entrada: lista, id y lo que de verdad pagaste · Proceso: valida (finito, ≥ 0) y redondea · Salida: lista con el precio corregido. */
export function cambiarPrecio(lista: ListaCompra, id: string, precio: number): ListaCompra {
  if (!Number.isFinite(precio) || precio < 0) return lista
  return { ...lista, items: lista.items.map((i) => (i.id === id ? { ...i, precio: redondear(precio) } : i)) }
}
export function fijarPresupuesto(lista: ListaCompra, presupuesto: number): ListaCompra {
  return { ...lista, presupuesto: Number.isFinite(presupuesto) && presupuesto > 0 ? redondear(presupuesto) : 0 }
}

/** «Sumar ganador»: el ganador de un duelo y lo que ahorras frente al descartado por la misma cantidad. */
export function itemDesdeDuelo(ev: DueloEvaluado): NuevoItem | null {
  if (ev.ganador === 'empate') return null
  const g = ev.ganador === 'A' ? ev.a : ev.b
  return { nombre: g.product_name, precio: redondear(g.total), ahorro: redondear(ev.ahorroPorUnidad * g.cantidadBase) }
}

export type NivelPresupuesto = 'sin_tope' | 'normal' | 'cerca' | 'excedido'
export interface EstadoPresupuesto {
  gasto: number; ahorro: number; restante: number; fraccion: number; nivel: NivelPresupuesto
  /** Lo que falta por comprar (ítems sin pagado), al precio previsto. */
  pendiente: number
  /** Suma de pagado - precio en lo comprado: > 0 = en caja cobraron más de lo previsto. */
  diferenciaCaja: number
  comprados: number
}

/** Entrada: lista · Proceso: suma lo pagado (o lo previsto si falta), lo pendiente y la diferencia en caja · Salida: estado para la barra. */
export function estadoPresupuesto(lista: ListaCompra): EstadoPresupuesto {
  const gasto = redondear(lista.items.reduce((s, i) => s + (i.pagado ?? i.precio), 0))
  const ahorro = redondear(lista.items.reduce((s, i) => s + i.ahorro, 0))
  const pendiente = redondear(lista.items.reduce((s, i) => s + (i.pagado === undefined ? i.precio : 0), 0))
  const diferenciaCaja = redondear(lista.items.reduce((s, i) => s + (i.pagado === undefined ? 0 : i.pagado - i.precio), 0))
  const comprados = lista.items.filter((i) => i.pagado !== undefined).length
  const base = { gasto, ahorro, pendiente, diferenciaCaja, comprados }
  const tope = lista.presupuesto
  if (tope <= 0) return { ...base, restante: 0, fraccion: 0, nivel: 'sin_tope' }
  const fraccion = gasto / tope
  const nivel = fraccion > 1 ? 'excedido' : fraccion >= UMBRAL_CERCA ? 'cerca' : 'normal'
  return { ...base, restante: redondear(tope - gasto), fraccion, nivel }
}

/** Entrada: lista, id y lo pagado en caja (por defecto el previsto) · Salida: ítem marcado como comprado. */
export function marcarComprado(lista: ListaCompra, id: string, pagado?: number): ListaCompra {
  if (pagado !== undefined && (!Number.isFinite(pagado) || pagado < 0)) return lista
  return { ...lista, items: lista.items.map((i) => (i.id === id ? { ...i, pagado: redondear(pagado ?? i.precio) } : i)) }
}
/** Quita lo pagado: el ítem vuelve a pendiente y el saldo al previsto. */
export function desmarcarComprado(lista: ListaCompra, id: string): ListaCompra {
  return { ...lista, items: lista.items.map((i) => (i.id === id ? sinPagado(i) : i)) }
}
/** Quita de la lista todo lo ya comprado. */
export function limpiarComprados(lista: ListaCompra): ListaCompra {
  return { ...lista, items: lista.items.filter((i) => i.pagado === undefined) }
}
function sinPagado(i: ItemLista): ItemLista {
  const { pagado: _pagado, ...resto } = i
  return resto
}

