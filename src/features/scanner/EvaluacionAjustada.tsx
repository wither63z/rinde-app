import ChevronDown from 'lucide-react/icons/chevron-down'
import SlidersHorizontal from 'lucide-react/icons/sliders-horizontal'
import { useState } from 'react'
import { ControlesDuelo } from '../../components/ControlesDuelo'
import type { Ajuste as Ajustes } from '../../components/afiliacion'
import type { DueloEvaluado, DueloInvalido } from '../../lib/evaluarDuelo'
import { dinero } from '../../lib/formato'
import { verdictText } from '../../lib/veredicto'

interface Props {
  ajustes: { A: Ajustes; B: Ajustes }
  onCambio: (lado: 'A' | 'B', valor: Ajustes) => void
  ev: DueloEvaluado | DueloInvalido | null
  /** Solo se muestra el veredicto ajustado si el usuario cambió algo. */
  ajustado: boolean
}

/** Botón «Ajustar impuesto o promo» (cerrado al inicio) y el veredicto recalculado con esos datos. */
export function EvaluacionAjustada({ ajustes, onCambio, ev, ajustado }: Props) {
  const [abierto, setAbierto] = useState(false)
  return (
    <div className="panel-rinde">
      <button type="button" aria-expanded={abierto} aria-controls="ajustes-escaner" onClick={() => setAbierto((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-2 text-left font-semibold">
        <span className="flex items-center gap-2"><SlidersHorizontal aria-hidden="true" size={18} /> ¿Hay promoción, descuento de afiliado o falta el IVA?</span>
        <ChevronDown aria-hidden="true" size={18} className={`transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>
      {abierto && (
        <div id="ajustes-escaner" className="mt-3 grid gap-4 sm:grid-cols-2">
          {(['A', 'B'] as const).map((lado) => (
            <fieldset key={lado} className="min-w-0 space-y-2">
              <legend className="titular text-sm">Producto {lado}</legend>
              <ControlesDuelo id={`escaner-${lado}`} valor={ajustes[lado]} onCambio={(v) => onCambio(lado, v)} />
            </fieldset>
          ))}
        </div>
      )}
      <div aria-live="polite" className="space-y-1 empty:hidden [&:not(:empty)]:mt-3">
        {ajustado && ev?.ok && (
          // El veredicto visible está arriba (DuelResult); aquí solo se anuncia el cambio.
          <p className="sr-only">Con tus ajustes: {verdictText(ev.comparacion)}</p>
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
    </div>
  )
}
