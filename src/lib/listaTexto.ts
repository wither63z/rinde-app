import {
  listaCompraSchema, MARCAS_PAGO, TIPOS_LOCAL, type ItemLista, type ListaCompra,
} from '../schemas/listaCompra.schemas'
import { estadoPresupuesto, ETIQUETA_LOCAL, ETIQUETA_MARCA, sinEmojis } from './listaCompra'

const usd = (n: number) => `$${n.toFixed(2).replace('.', ',')}`
const aNumero = (t: string) => Number(t.replace(/\s/g, '').replace(',', '.'))

/** Entrada: lista · Proceso: una línea por ítem con [x] (comprado) o [ ] y sus etiquetas · Salida: texto plano para WhatsApp. */
export function exportarTexto(lista: ListaCompra): string {
  const e = estadoPresupuesto(lista)
  const lineas = lista.items.map((i) => {
    const extras = [i.ciudad, i.local && ETIQUETA_LOCAL[i.local], i.marca && ETIQUETA_MARCA[i.marca]].filter(Boolean)
    const casilla = i.pagado === undefined ? '[ ]' : '[x]'
    return `- ${casilla} ${sinEmojis(i.nombre)}: ${usd(i.pagado ?? i.precio)}${extras.length ? ` (${extras.join(', ')})` : ''}`
  })
  return [
    'Lista Rinde',
    ...(lista.presupuesto > 0 ? [`Presupuesto: ${usd(lista.presupuesto)}`] : []),
    ...lineas,
    `Total: ${usd(e.gasto)}`,
    ...(e.comprados > 0 && e.pendiente > 0 ? [`Falta comprar: ${usd(e.pendiente)}`] : []),
    ...(e.ahorro > 0 ? [`Ahorro frente a lo descartado: ${usd(e.ahorro)}`] : []),
  ].join('\n')
}

const porEtiqueta = <K extends string>(mapa: Record<K, string>, claves: readonly K[], t: string) =>
  claves.find((k) => mapa[k] === t.toLowerCase())

export type Importacion = { ok: true; lista: ListaCompra } | { ok: false; mensaje: string }

/** Entrada: texto pegado · Proceso: lee presupuesto, ítems y [x]/[ ] y valida con Zod · Salida: lista o motivo. */
export function importarTexto(texto: string, nuevoId: (n: number) => string): Importacion {
  let presupuesto = 0
  const items: ItemLista[] = []
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = sinEmojis(cruda)
    const tope = /^presupuesto:\s*\$?\s*([\d.,]+)$/i.exec(linea)
    if (tope?.[1]) { presupuesto = aNumero(tope[1]); continue }
    const m = /^[-*•]\s*(?:\[([ xX])\]\s*)?(.+?):\s*\$?\s*([\d.,]+)\s*(?:\((.*)\))?$/.exec(linea)
    if (!m?.[2] || !m[3]) continue
    const precio = aNumero(m[3])
    const comprado = m[1]?.toLowerCase() === 'x'
    const item: ItemLista = { id: nuevoId(items.length), nombre: m[2], precio, ahorro: 0, ...(comprado ? { pagado: precio } : {}) }
    for (const parte of (m[4] ?? '').split(',').map((p) => p.trim()).filter(Boolean)) {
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
