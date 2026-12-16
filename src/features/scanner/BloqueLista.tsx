import { useEffect, useState } from 'react'
import { ListaPresupuesto } from '../../components/ListaPresupuesto'
import { agregarItem, cambiarPrecio, exportarTexto, fijarPresupuesto, importarTexto, quitarItem } from '../../lib/listaCompra'
import type { ListaCompra } from '../../schemas/listaCompra.schemas'
import { actualizarLista, EVENTO_LISTA, guardarLista, leerLista, nuevoIdItem } from '../../services/listaLocal'

/** Conecta el bloque de lista con localStorage; se refresca si otra parte de la app suma un ítem. */
export function BloqueLista() {
  const [lista, setLista] = useState<ListaCompra>(leerLista)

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

  return (
    <ListaPresupuesto
      lista={lista}
      onPresupuesto={(usd) => cambiar((l) => fijarPresupuesto(l, usd))}
      onAgregar={(item) => cambiar((l) => agregarItem(l, item, nuevoIdItem()))}
      onQuitar={(id) => cambiar((l) => quitarItem(l, id))}
      onPrecio={(id, usd) => cambiar((l) => cambiarPrecio(l, id, usd))}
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
