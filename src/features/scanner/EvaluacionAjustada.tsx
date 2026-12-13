import SlidersHorizontal from 'lucide-react/icons/sliders-horizontal'
import { AjustesProducto } from '../../components/AjustesProducto'
import type { AjustesProducto as Ajustes } from '../../lib/ajustesProducto'
import type { DueloEvaluado, DueloInvalido } from '../../lib/evaluarDuelo'
import { dinero } from '../../lib/formato'
import { verdictText } from '../../lib/calculateRealCost'

interface Props {
  ajustes: { A: Ajustes; B: Ajustes }
  onCambio: (lado: 'A' | 'B', valor: Ajustes) => void
  ev: DueloEvaluado | DueloInvalido | null
  /** Solo se muestra el veredicto ajustado si el usuario cambió algo. */
  ajustado: boolean
}

/** Controles de unidad, IVA y promo por producto, y el veredicto recalculado con ellos. */
export function EvaluacionAjustada({ ajustes, onCambio, ev, ajustado }: Props) {
  return (
    <details className="panel-rinde group" open={ajustado || undefined}>
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
        <SlidersHorizontal aria-hidden="true" size={18} /> Unidad, IVA y promoción
      </summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {(['A', 'B'] as const).map((lado) => (
          <fieldset key={lado} className="min-w-0 space-y-2">
            <legend className="titular text-sm">Producto {lado}</legend>
            <AjustesProducto id={`escaner-${lado}`} valor={ajustes[lado]} onCambio={(v) => onCambio(lado, v)} />
          </fieldset>
        ))}
      </div>
      <div aria-live="polite" className="mt-3 space-y-1">
        {ajustado && ev?.ok && (
          <p className="precio rounded-xl border-l-[6px] border-rinde bg-niebla p-3 text-lg text-rinde">
            Con tus ajustes: {verdictText(ev.comparacion)}
          </p>
        )}
        {ev?.ok && ev.proyeccion4Compras > 0 && (
          <p className="text-sm text-tinta">
            En 4 compras ahorras <strong className="precio text-rinde">{dinero(ev.proyeccion4Compras)}</strong> con el producto {ev.ganador}.
          </p>
        )}
        {ajustado && ev?.ok && ev.ofertaEnganosa && (
          <p className="text-sm font-semibold text-oferta">
            Oferta engañosa en {ev.ofertaEnganosa.slot}: pagas <span className="precio">{Math.round(ev.ofertaEnganosa.sobrecostoPercent)} %</span> más por unidad.
          </p>
        )}
        {ev && !ev.ok && <p className="text-sm font-medium text-aviso">{ev.mensaje}</p>}
      </div>
    </details>
  )
}
