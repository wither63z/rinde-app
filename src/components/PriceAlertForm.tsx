import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { ALERT_TYPES, CATEGORIES, UNITS, priceAlertSchema, type PriceAlertInput } from '../schemas/rinde.schemas'
import { TIPO_ALERTA } from '../lib/etiquetas'
import { CATEGORY_LABEL } from './categoryLabels'

const input = 'control-rinde'
const optionalNumber = (value: string) => value === '' ? undefined : Number(value)

interface Props {
  onReport: (data: PriceAlertInput) => Promise<void>
  /** Prellenado opcional (p. ej. reduflación detectada en el escáner). */
  valoresIniciales?: Partial<PriceAlertInput>
}

export function PriceAlertForm({ onReport, valoresIniciales }: Props) {
  const { register, control, handleSubmit, reset, setError, formState } = useForm<PriceAlertInput>({
    resolver: zodResolver(priceAlertSchema),
    defaultValues: { category: 'otro', alert_type: 'oferta_falsa', ...valoresIniciales },
    shouldUnregister: true,
  })
  const shrinkflation = useWatch({ control, name: 'alert_type' }) === 'reduflacion'
  const submit = handleSubmit(async (data) => {
    try {
      await onReport(data)
      reset()
    } catch (error) {
      setError('root', { message: error instanceof Error ? error.message : 'No se pudo enviar el reporte.' })
    }
  })

  return (
    <form className="panel-rinde space-y-3" onSubmit={submit} noValidate>
      <h3 className="titular text-lg">Aporta al Radar</h3>
      <p className="text-sm text-gris">Cuenta una oferta que sí conviene, una engañosa, un producto que trae menos o un cobro distinto al cartel. Un inspector lo revisa antes de publicarlo.</p>
      <label className="block">Producto<input className={input} maxLength={120} {...register('product_name')} /></label>
      <label className="block">Tienda (opcional)<input className={input} maxLength={120} {...register('store_name')} /></label>
      <label className="block">Categoría
        <select className={input} {...register('category')}>
          {CATEGORIES.map((category) => <option key={category} value={category}>{CATEGORY_LABEL[category]}</option>)}
        </select>
      </label>
      <label className="block">Tipo de reporte
        <select className={input} {...register('alert_type')}>
          {ALERT_TYPES.map((t) => <option key={t} value={t}>{TIPO_ALERTA[t]}</option>)}
        </select>
      </label>
      <label className="block">Descripción<textarea className={input} maxLength={1000} {...register('description')} /></label>
      <label className="block">Precio (USD, opcional)
        <input className={input} type="number" step="any" {...register('price', { setValueAs: optionalNumber })} />
      </label>
      {shrinkflation && (
        <>
          {([['previous_quantity', 'Cantidad anterior'], ['current_quantity', 'Cantidad actual']] as const).map(([key, label]) => (
            <label className="block" key={key}>{label}
              <input className={input} type="number" step="any" {...register(key, { setValueAs: optionalNumber })} />
            </label>
          ))}
          <label className="block">Unidad
            <select className={input} aria-label="Unidad" {...register('unit', { setValueAs: (value: string) => value || undefined })}>
              <option value="">Elige una unidad</option>
              {UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </label>
        </>
      )}
      <div role="alert" className="text-sm text-aviso">
        {Object.entries(formState.errors).map(([key, error]) => error.message && <p key={key}>{error.message}</p>)}
      </div>
      <button type="submit" disabled={formState.isSubmitting} className="boton-rinde">
        {formState.isSubmitting ? 'Enviando…' : 'Enviar reporte'}
      </button>
    </form>
  )
}
