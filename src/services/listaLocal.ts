import { agregarItem, LISTA_VACIA, sinEmojis } from '../lib/listaCompra'
import { leerJson, respaldar, soloValidos } from './almacenLocal'
import { itemRescatableSchema, LIMITE_ITEMS_LISTA, listaCompraSchema, type ListaCompra, type NuevoItem } from '../schemas/listaCompra.schemas'

/** Clave versionada: si cambia el esquema, se sube a v2 sin romper lo guardado. */
export const CLAVE_LISTA = 'rinde:lista:v1'
/** Evento para que el bloque se actualice cuando otra pantalla suma un ítem. */
export const EVENTO_LISTA = 'rinde:lista'

const hayAlmacen = () => typeof localStorage !== 'undefined'

/** Entrada: localStorage · Proceso: JSON.parse + safeParse · Salida: lista válida, rescatada o vacía. */
export function leerLista(): ListaCompra {
  const datos = leerJson(CLAVE_LISTA)
  if (datos === undefined) return LISTA_VACIA
  const r = listaCompraSchema.safeParse(datos)
  return r.success ? r.data : rescatarLista(datos)
}

/** Conserva los productos que se entienden; si solo falla una etiqueta (local, pago…), se quita la etiqueta. */
function rescatarLista(datos: unknown): ListaCompra {
  respaldar(CLAVE_LISTA)
  const { presupuesto, items } = (datos ?? {}) as Partial<Record<keyof ListaCompra, unknown>>
  const { validos } = soloValidos(itemRescatableSchema, items)
  const tope = listaCompraSchema.shape.presupuesto.safeParse(presupuesto)
  return { ...LISTA_VACIA, presupuesto: tope.success ? tope.data : 0, items: validos.slice(0, LIMITE_ITEMS_LISTA) }
}

type GuardadoLista = { ok: true; lista: ListaCompra } | { ok: false; mensaje: string }
const ERROR_ALMACEN = 'No se pudo guardar la lista en este dispositivo. Revisa el espacio disponible e inténtalo de nuevo.'

/** Actualiza las pantallas solo después de persistir una lista válida. */
export function guardarLista(lista: ListaCompra): GuardadoLista {
  const r = listaCompraSchema.safeParse(lista)
  if (!r.success) return { ok: false, mensaje: 'No se guardó la lista. Revisa los datos e inténtalo de nuevo.' }
  if (!hayAlmacen()) return { ok: false, mensaje: ERROR_ALMACEN }
  try {
    localStorage.setItem(CLAVE_LISTA, JSON.stringify(r.data))
  } catch {
    return { ok: false, mensaje: ERROR_ALMACEN }
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_LISTA))
  return { ok: true, lista: r.data }
}

/** Aplica un cambio puro. Si no se guarda, devuelve la última lista persistida. */
export function actualizarLista(cambio: (l: ListaCompra) => ListaCompra): ListaCompra {
  const previa = leerLista()
  const resultado = guardarLista(cambio(previa))
  return resultado.ok ? resultado.lista : previa
}

/** Agrega desde el formulario o el escáner, con el mismo límite y confirmación de guardado. */
export function agregarALista(item: NuevoItem): GuardadoLista {
  if (!sinEmojis(item.nombre)) return { ok: false, mensaje: 'Escribe el nombre del producto; no uses solo emojis.' }
  const lista = leerLista()
  if (lista.items.length >= LIMITE_ITEMS_LISTA) {
    return { ok: false, mensaje: `Tu lista admite hasta ${LIMITE_ITEMS_LISTA} productos. Quita uno antes de agregar otro.` }
  }
  return guardarLista(agregarItem(lista, item, nuevoIdItem()))
}

export function nuevoIdItem(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
