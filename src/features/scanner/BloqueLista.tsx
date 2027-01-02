import { useCallback, useEffect, useState } from 'react'
import { ListaPresupuesto } from '../../components/ListaPresupuesto'
import {
  cambiarPrecio, desmarcarComprado, fijarPresupuesto, limpiarComprados, marcarComprado, quitarItem,
} from '../../lib/listaCompra'
import { exportarTexto, importarTexto } from '../../lib/listaTexto'
import { listaCompraSchema, type ListaCompra } from '../../schemas/listaCompra.schemas'
import { actualizarLista, agregarALista, EVENTO_LISTA, guardarLista, leerLista, nuevoIdItem } from '../../services/listaLocal'
import { leerPreferencias } from '../../services/preferenciasLocal'

type Eliminado = { item: ListaCompra['items'][number]; indice: number }

/** Conecta el bloque de lista con localStorage; se refresca si otra parte de la app suma un ítem. */
export function BloqueLista() {
  const [lista, setLista] = useState<ListaCompra>(leerLista)
  // Guardar solo lo borrado para no descartar cambios posteriores.
  // Al pegar una lista se guarda la anterior entera: «Reemplazar mi lista» borra todo y debe poder volver.
  const [deshacer, setDeshacer] = useState<{ eliminados: Eliminado[]; mensaje: string; previa?: ListaCompra } | null>(null)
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
    const previa = leerLista()
    const nueva = f(previa)
    const restantes = new Set(nueva.items.map(i => i.id))
    const eliminados = previa.items.flatMap((item, indice) => restantes.has(item.id) ? [] : [{ item, indice }])
    const guardado = guardarLista(nueva)
    if (!guardado.ok) return
    setLista(guardado.lista)
    setDeshacer(eliminados.length ? { eliminados, mensaje } : null)
  }
  const cerrar = useCallback(() => setDeshacer(null), [])
  const nombreDe = (id: string) => lista.items.find((i) => i.id === id)?.nombre ?? 'el producto'

  return (
    <ListaPresupuesto
      lista={lista}
      habitual={habitual}
      onPresupuesto={(usd) => cambiar((l) => fijarPresupuesto(l, usd))}
      onAgregar={(item) => {
        const resultado = agregarALista(item)
        if (!resultado.ok) return resultado.mensaje
        setLista(resultado.lista)
        return null
      }}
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
          if (deshacer.previa) {
            const restaurada = guardarLista(deshacer.previa)
            if (restaurada.ok) setLista(restaurada.lista)
            setDeshacer(null)
            return
          }
          cambiar(l => {
            const items = [...l.items]
            const ids = new Set(items.map(i => i.id))
            for (const { item, indice } of deshacer.eliminados) {
              if (ids.has(item.id)) continue
              ids.add(item.id)
              items.splice(Math.min(indice, items.length), 0, item)
            }
            const nueva = { ...l, items }
            return listaCompraSchema.safeParse(nueva).success ? nueva : l
          })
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
        const previa = leerLista()
        const resultado = guardarLista(r.lista)
        if (!resultado.ok) return resultado.mensaje
        setLista(resultado.lista)
        setDeshacer(previa.items.length ? { eliminados: [], mensaje: 'Reemplazaste tu lista.', previa } : null)
        return null
      }}
    />
  )
}
