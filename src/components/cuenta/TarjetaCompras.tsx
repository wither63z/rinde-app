import ShoppingBasket from 'lucide-react/icons/shopping-basket'
import { ETIQUETA_LOCAL } from '../../lib/listaCompra'
import { CIUDADES_SUGERIDAS, TIPOS_LOCAL, type TipoLocal } from '../../schemas/listaCompra.schemas'
import type { Preferencias, UnidadPeso } from '../../schemas/preferencias.schemas'
import { Interruptor, Segmento } from './Interruptor'

const IVAS: readonly (readonly [0 | 15, string])[] = [[15, '15 %'], [0, '0 %']]
const PESOS: readonly (readonly [UnidadPeso, string])[] = [['metrico', 'g / kg'], ['local', 'lb / oz']]
const esLocal = (v: string): v is TipoLocal => (TIPOS_LOCAL as readonly string[]).includes(v)

/** Preferencias de compra en Ecuador: ciudad, local, IVA, unidad y tope semanal. Solo props. */
export function TarjetaCompras({ prefs, onCambio }: { prefs: Preferencias; onCambio: (p: Partial<Preferencias>) => void }) {
  return (
    <section className="panel-rinde space-y-4" aria-labelledby="t-compras">
      <h2 id="t-compras" className="titular flex items-center gap-2 text-lg"><ShoppingBasket aria-hidden="true" size={20} /> Preferencias de compra en Ecuador</h2>
      <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
        <label className="block text-sm font-medium">Ciudad habitual
          <input className="control-rinde" list="ciudades-ec" maxLength={60} value={prefs.ciudad}
            onChange={(e) => onCambio({ ciudad: e.target.value })} />
          <datalist id="ciudades-ec">{CIUDADES_SUGERIDAS.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <label className="block text-sm font-medium">Dónde compras más
          <select className="control-rinde" value={prefs.local ?? ''} onChange={(e) => onCambio({ local: esLocal(e.target.value) ? e.target.value : null })}>
            <option value="">Sin elegir</option>
            {TIPOS_LOCAL.map((t) => <option key={t} value={t}>{ETIQUETA_LOCAL[t].replace(/^./, (l) => l.toUpperCase())}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
        <Segmento nombre="iva" leyenda="Impuesto por defecto" opciones={IVAS} valor={prefs.iva} onCambio={(iva) => onCambio({ iva })} />
        <Segmento nombre="peso" leyenda="Unidad de peso preferida" opciones={PESOS} valor={prefs.unidadPeso} onCambio={(unidadPeso) => onCambio({ unidadPeso })} />
      </div>
      <Interruptor id="iva-incluido" etiqueta="El precio del cartel ya incluye el impuesto"
        ayuda="Rinde arranca cada comparación con este ajuste; puedes cambiarlo en cada producto."
        activo={prefs.ivaIncluido} onCambio={(ivaIncluido) => onCambio({ ivaIncluido })} />
      <label className="block text-sm font-medium">Tope de presupuesto semanal (USD, 0 = sin tope)
        <input className="control-rinde" type="number" inputMode="decimal" min={0} step="0.01" value={prefs.presupuestoSemanal}
          onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= 0) onCambio({ presupuestoSemanal: n }) }} />
      </label>
    </section>
  )
}
