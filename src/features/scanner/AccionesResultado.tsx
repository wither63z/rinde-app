import Check from 'lucide-react/icons/check'
import PackageMinus from 'lucide-react/icons/package-minus'
import Save from 'lucide-react/icons/save'
import { useState } from 'react'
import { CATEGORY_LABEL } from '../../components/categoryLabels'
import { PriceAlertForm } from '../../components/PriceAlertForm'
import type { ComparisonError, ComparisonResult } from '../../lib/calculateRealCost'
import { numero } from '../../lib/formato'
import { detectarReduflacion, type Reduflacion } from '../../lib/reduflacion'
import { CATEGORIES, categorySchema, type Category, type PriceAlertInput, type ProductInput } from '../../schemas/rinde.schemas'
import { obtenerRepositorio } from '../../services/repositorio'
import type { DatosInicio } from './useDatosInicio'

interface Props {
  a: ProductInput | null
  b: ProductInput | null
  comparison: ComparisonResult | ComparisonError | null
  datos: DatosInicio
}

const secundario = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)] disabled:opacity-60'

/** Solo los campos del contrato (sin notas de la IA) se guardan en el duelo. */
const limpio = ({ product_name, price, quantity, unit }: ProductInput): ProductInput => ({ product_name, price, quantity, unit })

function prellenado(r: Reduflacion, precio: number, category: Category): Partial<PriceAlertInput> {
  return {
    product_name: r.product_name, category, alert_type: 'reduflacion', price: precio, unit: r.unit,
    previous_quantity: r.cantidadAnterior, current_quantity: r.cantidadActual,
    description: `El contenido bajó de ${numero(r.cantidadAnterior)} a ${numero(r.cantidadActual)} ${r.unit} (${Math.round(r.porcentajePerdido)} % menos).`,
  }
}

/** Guardar el duelo sin pasar por Manual y avisar de reduflación contra lo ya guardado o reportado. */
export function AccionesResultado({ a, b, comparison, datos }: Props) {
  const [category, setCategory] = useState<Category>('otro')
  const [estado, setEstado] = useState<'listo' | 'guardando' | 'guardado'>('listo')
  const [error, setError] = useState<string | null>(null)
  const [reportando, setReportando] = useState(false)
  const [reportado, setReportado] = useState(false)

  // Se compara contra lo cargado antes de guardar este duelo (no contra sí mismo).
  const [base] = useState(() => ({ scans: datos.scans, alertas: datos.alertas }))
  const hallazgo = [a, b].flatMap((p) => {
    const r = p ? detectarReduflacion(p, base.scans, base.alertas) : null
    return p && r ? [{ p, r }] : []
  })[0]

  async function guardar() {
    if (!a || !b || !comparison?.ok) return
    setEstado('guardando')
    setError(null)
    try {
      await obtenerRepositorio().guardarEscaneo({
        product_a: limpio(a), product_b: limpio(b), unit: comparison.unit, winner: comparison.winner,
        savings_percent: comparison.savingsPercent, source: 'ia', category,
      })
      setEstado('guardado')
      await datos.recargar()
    } catch (e) {
      setEstado('listo')
      setError(e instanceof Error ? e.message : 'No se pudo guardar el duelo.')
    }
  }

  async function reportar(data: PriceAlertInput) {
    await obtenerRepositorio().reportarAlerta(data)
    setReportando(false)
    setReportado(true)
  }

  return (
    <div className="space-y-3">
      {comparison?.ok && (
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="block space-y-1.5 text-sm font-semibold">
            Categoría
            <select className="control-rinde" value={category} disabled={estado !== 'listo'}
              onChange={(e) => setCategory(categorySchema.parse(e.target.value))}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void guardar()} disabled={estado !== 'listo'} className={`${secundario} min-h-12 bg-tinta text-white shadow-none`}>
            {estado === 'guardado' ? <Check aria-hidden="true" size={18} /> : <Save aria-hidden="true" size={18} />}
            {estado === 'guardando' ? 'Guardando…' : estado === 'guardado' ? 'Duelo guardado' : 'Guardar duelo'}
          </button>
        </div>
      )}
      {estado === 'guardado' && <p role="status" className="text-sm font-medium text-rinde">Duelo guardado en tu historial.</p>}
      {error && <p role="alert" className="text-sm font-medium text-oferta">{error}</p>}

      {hallazgo && (
        <div className="space-y-3 rounded-2xl border-l-[6px] border-aviso bg-white p-4">
          <p className="flex items-start gap-2 font-semibold text-aviso">
            <PackageMinus aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
            <span>
              Posible reduflación: {hallazgo.r.product_name} trae {numero(hallazgo.r.cantidadActual)} {hallazgo.r.unit}; antes
              tenía {numero(hallazgo.r.cantidadAnterior)} {hallazgo.r.unit}{' '}
              (<span className="precio">{Math.round(hallazgo.r.porcentajePerdido)} %</span> menos).
            </span>
          </p>
          {reportado ? (
            <p role="status" className="text-sm font-medium text-rinde">Reporte enviado. Un inspector lo revisará.</p>
          ) : !reportando && (
            <button type="button" className={secundario} onClick={() => setReportando(true)}>Reportar reduflación</button>
          )}
          {reportando && <PriceAlertForm onReport={reportar} valoresIniciales={prellenado(hallazgo.r, hallazgo.p.price, category)} />}
        </div>
      )}
    </div>
  )
}
