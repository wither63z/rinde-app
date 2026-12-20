import Search from 'lucide-react/icons/search'
import { ETIQUETA_LOCAL } from '../../lib/listaCompra'
import { CIUDADES_SUGERIDAS, TIPOS_LOCAL, type TipoLocal } from '../../schemas/listaCompra.schemas'

export interface FiltroLugar { producto: string; ciudad: string; local: TipoLocal | null }
const esLocal = (v: string): v is TipoLocal => (TIPOS_LOCAL as readonly string[]).includes(v)
const mayuscula = (t: string) => t.replace(/^./, (l) => l.toUpperCase())

/** Buscador del Radar: producto, ciudad y tipo de local. Solo props. */
export function BuscadorRadar({ valor, onCambio }: { valor: FiltroLugar; onCambio: (f: FiltroLugar) => void }) {
  return (
    <search className="panel-rinde space-y-3" aria-labelledby="buscador-radar">
      <h3 id="buscador-radar" className="titular flex items-center gap-2 text-lg"><Search aria-hidden="true" size={20} /> ¿Dónde conviene comprar antes de salir?</h3>
      <label className="block text-sm font-medium">Producto o tienda
        <input type="search" className="control-rinde" value={valor.producto} onChange={(e) => onCambio({ ...valor, producto: e.target.value })} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Ciudad
          <select className="control-rinde" value={valor.ciudad} onChange={(e) => onCambio({ ...valor, ciudad: e.target.value })}>
            <option value="">Todas</option>
            {[...new Set([...CIUDADES_SUGERIDAS, ...(valor.ciudad ? [valor.ciudad] : [])])].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">Tipo de local
          <select className="control-rinde" value={valor.local ?? ''} onChange={(e) => onCambio({ ...valor, local: esLocal(e.target.value) ? e.target.value : null })}>
            <option value="">Todos</option>
            {TIPOS_LOCAL.map((t) => <option key={t} value={t}>{mayuscula(ETIQUETA_LOCAL[t])}</option>)}
          </select>
        </label>
      </div>
      {valor.ciudad && (
        <button type="button" onClick={() => onCambio({ ...valor, ciudad: '' })} className="min-h-11 text-sm font-semibold text-tinta underline focus-visible:outline-2">
          Ver todas las ciudades
        </button>
      )}
    </search>
  )
}
