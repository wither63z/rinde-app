import { useState } from 'react'
import { comprimirFoto } from '../lib/imagen'
import { obtenerRepositorio } from '../services/repositorio'
import { Decimal, TecladoDecimal } from './Decimal'
import { leerCantidad, leerMonto } from '../lib/decimal'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { ALERT_TYPES, CATEGORIES, UNITS, priceAlertSchema, type PriceAlertInput } from '../schemas/rinde.schemas'
import { TIPO_ALERTA } from '../lib/etiquetas'
import { CATEGORY_LABEL } from './categoryLabels'
import { buscarDuplicadoReciente } from '../lib/deduplicarAlertas'
import type { PriceAlert } from '../types/repositorio'

const input = 'control-rinde'
const opcional = (leer: typeof leerMonto) => (v: unknown) => v === '' || v == null ? undefined : leer(v)

interface Props {
  onReport: (data: PriceAlertInput) => Promise<void>
  /** Prellenado opcional (p. ej. reduflación detectada en el escáner). */
  valoresIniciales?: Partial<PriceAlertInput>
  /** Reportes ya publicados, para avisar si alguien reportó lo mismo en las últimas 72 h. */
  existentes?: readonly PriceAlert[]
}

export function PriceAlertForm({ onReport, valoresIniciales, existentes = [] }: Props) {
  const [foto, setFoto] = useState<File | null>(null)
  const [avisoFoto, setAvisoFoto] = useState('')
  const { register, control, handleSubmit, reset, setError, formState } = useForm<PriceAlertInput>({
    resolver: zodResolver(priceAlertSchema),
    defaultValues: { category: 'otro', alert_type: 'oferta_falsa', ...valoresIniciales },
    shouldUnregister: true,
  })
  const [alertType, productName, storeName] = useWatch({ control, name: ['alert_type', 'product_name', 'store_name'] })
  const shrinkflation = alertType === 'reduflacion'
  const duplicado = productName && productName.trim().length >= 3
    ? buscarDuplicadoReciente({ product_name: productName, store_name: storeName ?? '', alert_type: alertType }, existentes)
    : null
  const submit = handleSubmit(async (data) => {
    try {
      let path = data.photo_path
      setAvisoFoto('')
      if (foto) {
        try {
          const img = await comprimirFoto(foto)
          const blob = new Blob([Uint8Array.from(atob(img.base64), c => c.charCodeAt(0))], { type: img.mimeType })
          path = await obtenerRepositorio().subirFotoEtiqueta(blob)
        } catch {
          setAvisoFoto('No pudimos adjuntar la foto. El reporte va solo con el texto.')
        }
      }
      await onReport({ ...data, photo_path: path })
      setFoto(null)
      reset()
    } catch (error) {
      setError('root', { message: error instanceof Error ? error.message : 'No se pudo enviar el reporte.' })
    }
  })

  return (
    <form className="panel-rinde space-y-3" onSubmit={submit} noValidate>
      <h3 className="titular text-lg">Compartir un reporte</h3>
      <p className="text-sm text-gris">Cuéntanos si viste una buena oferta, un producto que trae menos o un precio distinto en caja. Revisamos los reportes antes de publicarlos.</p>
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
      <label className="block">Adjuntar foto del cartel (opcional)
        <input className={input} type="file" accept="image/*" aria-describedby="nota-foto" disabled={formState.isSubmitting}
          onChange={e => { setFoto(e.target.files?.[0] ?? null); e.target.value = '' }} />
      </label>
      <p id="nota-foto" className="text-sm text-gris">Necesitas iniciar sesión. La foto se guarda en línea y la ven solo quienes revisan los reportes. Evita rostros, recibos y datos personales.</p>
      {foto && <button type="button" className="min-h-11 underline" disabled={formState.isSubmitting} onClick={() => setFoto(null)}>Quitar foto del reporte</button>}
      {avisoFoto && <p role="status" className="text-sm text-aviso">{avisoFoto}</p>}
      <TecladoDecimal>
      <label className="block">Precio (USD, opcional)
        <Decimal className={input} {...register('price', { setValueAs: opcional(leerMonto) })} />
      </label>
      {shrinkflation && (
        <>
          {([['previous_quantity', 'Cantidad anterior'], ['current_quantity', 'Cantidad actual']] as const).map(([key, label]) => (
            <label className="block" key={key}>{label}
              <Decimal className={input} {...register(key, { setValueAs: opcional(leerCantidad) })} />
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
      </TecladoDecimal>
      <div role="alert" className="text-sm text-aviso">
        {Object.entries(formState.errors).map(([key, error]) => error.message && <p key={key}>{error.message}</p>)}
      </div>
      {duplicado && (
        <p role="status" className="rounded-xl bg-niebla p-3 text-sm">
          <strong>Ya hay un reporte parecido:</strong> {duplicado.product_name}{duplicado.store_name ? ` en ${duplicado.store_name}` : ''}. Si lo viste igual, confírmalo: suma como una persona más.
        </p>
      )}
      <button type="submit" disabled={formState.isSubmitting} className="boton-rinde">
        {formState.isSubmitting ? 'Enviando…' : duplicado ? 'Confirmar que sigue igual' : 'Enviar reporte'}
      </button>
    </form>
  )
}
