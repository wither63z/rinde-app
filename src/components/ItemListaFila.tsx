import Check from 'lucide-react/icons/check'
import X from 'lucide-react/icons/x'
import { ETIQUETA_LOCAL, ETIQUETA_MARCA } from '../lib/listaCompra'
import type { ItemLista } from '../schemas/listaCompra.schemas'

interface Props {
  item: ItemLista
  onComprado: (id: string, comprado: boolean) => void
  /** Pendiente: corrige el precio previsto. Comprado: corrige lo pagado en caja. */
  onPrecio: (id: string, usd: number) => void
  onQuitar: (id: string) => void
}

/** Una fila de la lista: casilla de 44 px para «comprado», precio editable y quitar. Solo props. */
export function ItemListaFila({ item: i, onComprado, onPrecio, onQuitar }: Props) {
  const comprado = i.pagado !== undefined
  const extras = [i.ciudad, i.local && ETIQUETA_LOCAL[i.local], i.marca && ETIQUETA_MARCA[i.marca]].filter(Boolean).join(' · ')
  return (
    <li className="flex items-center justify-between gap-2 py-1.5">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
        <input type="checkbox" className="peer sr-only" checked={comprado} onChange={(e) => onComprado(i.id, e.target.checked)}
          aria-label={`${i.nombre}: ${comprado ? 'comprado' : 'pendiente'}`} />
        <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-xl border-2 peer-focus-visible:ring-3 peer-focus-visible:ring-tinta/40 ${comprado ? 'border-rinde bg-rinde text-white' : 'border-borde-control bg-white'}`}>
          {comprado && <Check size={20} strokeWidth={3} />}
        </span>
        <span className="min-w-0">
          <span className={`block truncate font-semibold ${comprado ? 'text-gris line-through' : ''}`}>{i.nombre}</span>
          {extras && <span className="block truncate text-xs text-gris">{extras}</span>}
        </span>
      </label>
      <span className="flex shrink-0 items-center gap-1">
        <label className="flex items-center gap-1 text-sm font-semibold text-gris">
          {comprado ? 'Pagué $' : '$'}
          <input key={comprado ? 'pagado' : 'previsto'} type="number" min="0" step="any" inputMode="decimal"
            aria-label={comprado ? `Lo que pagaste por ${i.nombre}` : `Precio previsto de ${i.nombre}`}
            className="h-11 w-20 rounded-xl border border-borde-control px-2 text-base text-tinta precio"
            defaultValue={i.pagado ?? i.precio} onChange={(ev) => { if (ev.target.value !== '') onPrecio(i.id, Number(ev.target.value)) }} />
        </label>
        <button type="button" aria-label={`Quitar ${i.nombre}`} onClick={() => onQuitar(i.id)} className="grid size-11 place-items-center rounded-xl text-gris hover:bg-niebla">
          <X aria-hidden="true" size={18} />
        </button>
      </span>
    </li>
  )
}
