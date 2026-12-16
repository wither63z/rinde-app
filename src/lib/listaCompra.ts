import type { DueloEvaluado } from './evaluarDuelo'
import {
  listaCompraSchema, MARCAS_PAGO, TIPOS_LOCAL,
  type ItemLista, type ListaCompra, type MarcaPago, type NuevoItem, type TipoLocal,
} from '../schemas/listaCompra.schemas'

export const LISTA_VACIA: ListaCompra = { version: 1, presupuesto: 0, items: [] }
/** Desde qué fracción del tope se avisa que estás cerca. */
export const UMBRAL_CERCA = 0.85

export const ETIQUETA_LOCAL: Record<TipoLocal, string> = {
  supermercado: 'supermercado', descuento: 'tienda de descuento', mercado: 'mercado', tienda_barrio: 'tienda de barrio',
}
export const ETIQUETA_MARCA: Record<MarcaPago, string> = { solo_efectivo: 'solo efectivo', requiere_afiliacion: 'requiere afiliación' }

const redondear = (n: number) => Math.round(n * 100) / 100
const sinEmojis = (t: string) => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim()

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
export interface EstadoPresupuesto { gasto: number; ahorro: number; restante: number; fraccion: number; nivel: NivelPresupuesto }

/** Entrada: lista · Proceso: suma gasto y ahorro y compara con el tope · Salida: estado para la barra. */
export function estadoPresupuesto(lista: ListaCompra): EstadoPresupuesto {
  const gasto = redondear(lista.items.reduce((s, i) => s + i.precio, 0))
  const ahorro = redondear(lista.items.reduce((s, i) => s + i.ahorro, 0))
  const tope = lista.presupuesto
  if (tope <= 0) return { gasto, ahorro, restante: 0, fraccion: 0, nivel: 'sin_tope' }
  const fraccion = gasto / tope
  const nivel = fraccion > 1 ? 'excedido' : fraccion >= UMBRAL_CERCA ? 'cerca' : 'normal'
  return { gasto, ahorro, restante: redondear(tope - gasto), fraccion, nivel }
}

const usd = (n: number) => `$${n.toFixed(2).replace('.', ',')}`
const aNumero = (t: string) => Number(t.replace(/\s/g, '').replace(',', '.'))

/** Entrada: lista · Proceso: una línea por ítem con sus etiquetas · Salida: texto plano para WhatsApp. */
export function exportarTexto(lista: ListaCompra): string {
  const e = estadoPresupuesto(lista)
  const lineas = lista.items.map((i) => {
    const extras = [i.ciudad, i.local && ETIQUETA_LOCAL[i.local], i.marca && ETIQUETA_MARCA[i.marca]].filter(Boolean)
    return `- ${sinEmojis(i.nombre)}: ${usd(i.precio)}${extras.length ? ` (${extras.join(', ')})` : ''}`
  })
  return [
    'Lista Rinde',
    ...(lista.presupuesto > 0 ? [`Presupuesto: ${usd(lista.presupuesto)}`] : []),
    ...lineas,
    `Total: ${usd(e.gasto)}`,
    ...(e.ahorro > 0 ? [`Ahorro frente a lo descartado: ${usd(e.ahorro)}`] : []),
  ].join('\n')
}

const porEtiqueta = <K extends string>(mapa: Record<K, string>, claves: readonly K[], t: string) =>
  claves.find((k) => mapa[k] === t.toLowerCase())

export type Importacion = { ok: true; lista: ListaCompra } | { ok: false; mensaje: string }

/** Entrada: texto pegado · Proceso: lee presupuesto e ítems y valida con Zod · Salida: lista o motivo. */
export function importarTexto(texto: string, nuevoId: (n: number) => string): Importacion {
  let presupuesto = 0
  const items: ItemLista[] = []
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = sinEmojis(cruda)
    const tope = /^presupuesto:\s*\$?\s*([\d.,]+)$/i.exec(linea)
    if (tope?.[1]) { presupuesto = aNumero(tope[1]); continue }
    const m = /^[-*•]\s*(.+?):\s*\$?\s*([\d.,]+)\s*(?:\((.*)\))?$/.exec(linea)
    if (!m?.[1] || !m[2]) continue
    const item: ItemLista = { id: nuevoId(items.length), nombre: m[1], precio: aNumero(m[2]), ahorro: 0 }
    for (const parte of (m[3] ?? '').split(',').map((p) => p.trim()).filter(Boolean)) {
      const local = porEtiqueta(ETIQUETA_LOCAL, TIPOS_LOCAL, parte)
      const marca = porEtiqueta(ETIQUETA_MARCA, MARCAS_PAGO, parte)
      if (local) item.local = local
      else if (marca) item.marca = marca
      else item.ciudad = parte
    }
    items.push(item)
  }
  if (items.length === 0) return { ok: false, mensaje: 'No encontré ítems. Usa líneas como «- Arroz 1 kg: $1,20».' }
  const r = listaCompraSchema.safeParse({ version: 1, presupuesto, items })
  return r.success ? { ok: true, lista: r.data } : { ok: false, mensaje: 'El texto tiene precios o datos no válidos.' }
}
