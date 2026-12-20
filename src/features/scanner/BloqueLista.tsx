import { useCallback, useEffect, useState } from 'react'
import { ListaPresupuesto } from '../../components/ListaPresupuesto'
import {
  agregarItem, cambiarPrecio, desmarcarComprado, fijarPresupuesto, limpiarComprados, marcarComprado, quitarItem,
} from '../../lib/listaCompra'
import { exportarTexto, importarTexto } from '../../lib/listaTexto'
import type { ListaCompra } from '../../schemas/listaCompra.schemas'
import { actualizarLista, EVENTO_LISTA, guardarLista, leerLista, nuevoIdItem } from '../../services/listaLocal'
import { leerPreferencias } from '../../services/preferenciasLocal'

/** Conecta el bloque de lista con localStorage; se refresca si otra parte de la app suma un ítem. */
export function BloqueLista() {
  const [lista, setLista] = useState<ListaCompra>(leerLista)
  // Última acción que borra algo: lista anterior y mensaje (5 s para deshacer).
  const [deshacer, setDeshacer] = useState<{ previa: ListaCompra; mensaje: string } | null>(null)
  const [habitual] = useState(() => { const p = leerPreferencias(); return { ciudad: p.ciudad, local: p.local } })

  useEffect(() => {
    const refrescar = () => setLista(leerLista())
    window.addEventListener(EVENTO_LISTA, refrescar)
    window.addEventListener('storage', refrescar)
    return () => {
      window.removeEventListener(EVENTO_LISTA, refrescar)
      window.removeEventListener('storage', refrescar)
    }
  }, [])

  const cambiar = (f: (l: ListaCompra) => ListaCompra) => setLista(actualizarLista(f))
  const borrar = (f: (l: ListaCompra) => ListaCompra, mensaje: string) => {
    setDeshacer({ previa: lista, mensaje })
    cambiar(f)
  }
  const cerrar = useCallback(() => setDeshacer(null), [])
  const nombreDe = (id: string) => lista.items.find((i) => i.id === id)?.nombre ?? 'el producto'

  return (
    <ListaPresupuesto
      lista={lista}
      habitual={habitual}
      onPresupuesto={(usd) => cambiar((l) => fijarPresupuesto(l, usd))}
      onAgregar={(item) => cambiar((l) => agregarItem(l, item, nuevoIdItem()))}
      onQuitar={(id) => borrar((l) => quitarItem(l, id), `Quitaste ${nombreDe(id)}.`)}
      onPrecio={(id, usd) => cambiar((l) => (l.items.find((i) => i.id === id)?.pagado === undefined
        ? cambiarPrecio(l, id, usd) : marcarComprado(l, id, usd)))}
      onComprado={(id, comprado) => cambiar((l) => (comprado ? marcarComprado(l, id) : desmarcarComprado(l, id)))}
      onLimpiarComprados={() => borrar(limpiarComprados, 'Quitaste lo comprado.')}
      deshacer={{
        mensaje: deshacer?.mensaje ?? null,
        onCerrar: cerrar,
        onDeshacer: () => {
          if (!deshacer) return
          guardarLista(deshacer.previa)
          setLista(deshacer.previa)
          setDeshacer(null)
        },
      }}
      onCopiar={async () => {
        try {
          await navigator.clipboard.writeText(exportarTexto(lista))
          return true
        } catch {
          return false
        }
      }}
      onImportar={(texto) => {
        const r = importarTexto(texto, () => nuevoIdItem())
        if (!r.ok) return r.mensaje
        guardarLista(r.lista)
        setLista(r.lista)
        return null
      }}
    />
  )
}
