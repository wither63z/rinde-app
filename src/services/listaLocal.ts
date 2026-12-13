import { LISTA_VACIA } from '../lib/listaCompra'
import { listaCompraSchema, type ListaCompra } from '../schemas/listaCompra.schemas'

/** Clave versionada: si cambia el esquema, se sube a v2 sin romper lo guardado. */
export const CLAVE_LISTA = 'rinde:lista:v1'
/** Evento para que el bloque se actualice cuando otra pantalla suma un ítem. */
export const EVENTO_LISTA = 'rinde:lista'

const hayAlmacen = () => typeof localStorage !== 'undefined'

/** Entrada: localStorage · Proceso: JSON.parse + safeParse · Salida: lista válida o vacía (funciona sin red). */
export function leerLista(): ListaCompra {
  if (!hayAlmacen()) return LISTA_VACIA
  try {
    const crudo = localStorage.getItem(CLAVE_LISTA)
    if (!crudo) return LISTA_VACIA
    const r = listaCompraSchema.safeParse(JSON.parse(crudo))
    return r.success ? r.data : LISTA_VACIA
  } catch {
    return LISTA_VACIA
  }
}

/** Guarda la lista validada y avisa a los bloques abiertos. */
export function guardarLista(lista: ListaCompra): void {
  const r = listaCompraSchema.safeParse(lista)
  if (!r.success || !hayAlmacen()) return
  localStorage.setItem(CLAVE_LISTA, JSON.stringify(r.data))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_LISTA))
}

/** Aplica un cambio puro sobre la lista guardada. */
export function actualizarLista(cambio: (l: ListaCompra) => ListaCompra): ListaCompra {
  const nueva = cambio(leerLista())
  guardarLista(nueva)
  return nueva
}

export function nuevoIdItem(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
