import PackageMinus from 'lucide-react/icons/package-minus'
import { useState } from 'react'
import { PriceAlertForm } from '../../components/PriceAlertForm'
import { numero } from '../../lib/formato'
import type { Reduflacion } from '../../lib/reduflacion'
import type { Category, PriceAlertInput } from '../../schemas/rinde.schemas'
import { obtenerRepositorio } from '../../adapters/repositorioHistorial'

const secundario = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)]'

function prellenado(r: Reduflacion, precio: number, category: Category): Partial<PriceAlertInput> {
  return {
    product_name: r.product_name, category, alert_type: 'reduflacion', price: precio, unit: r.unit,
    previous_quantity: r.cantidadAnterior, current_quantity: r.cantidadActual,
    description: `El contenido bajó de ${numero(r.cantidadAnterior)} a ${numero(r.cantidadActual)} ${r.unit} (${Math.round(r.porcentajePerdido)} % menos).`,
  }
}

/** Aviso de reduflación (color aviso) con reporte prellenado al Radar. */
export function AvisoReduflacion({ r, precio, category }: { r: Reduflacion; precio: number; category: Category }) {
  const [reportando, setReportando] = useState(false)
  const [reportado, setReportado] = useState(false)

  async function reportar(data: PriceAlertInput) {
    await obtenerRepositorio().reportarAlerta(data)
    setReportando(false)
    setReportado(true)
  }

  return (
    <div className="space-y-3 rounded-2xl border-l-[6px] border-aviso bg-white p-4">
      <p className="flex items-start gap-2 font-semibold text-aviso">
        <PackageMinus aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
        <span>
          Trae menos que antes: {r.product_name} trae {numero(r.cantidadActual)} {r.unit}; antes
          tenía {numero(r.cantidadAnterior)} {r.unit}{' '}
          (<span className="precio">{Math.round(r.porcentajePerdido)} %</span> menos).
        </span>
      </p>
      {reportado ? (
        <p role="status" className="text-sm font-medium text-rinde">Reporte enviado. Un inspector lo revisará.</p>
      ) : !reportando && (
        <button type="button" className={secundario} onClick={() => setReportando(true)}>Avisar a otros compradores</button>
      )}
      {reportando && <PriceAlertForm onReport={reportar} valoresIniciales={prellenado(r, precio, category)} />}
    </div>
  )
}
