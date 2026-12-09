import ArrowLeftRight from 'lucide-react/icons/arrow-left-right'
import Eraser from 'lucide-react/icons/eraser'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { calculateRealCost } from '../lib/calculateRealCost'
import { costoUnitario } from '../lib/formato'
import { UNIDAD_OPCION, UNIDAD_SINGULAR } from '../lib/etiquetas'
import { CATEGORIES, categorySchema, manualCompareSchema, UNITS, type Category, type ManualCompareInput, type ProductInput } from '../schemas/rinde.schemas'
import { ComparisonCard } from './ComparisonCard'
import { CATEGORY_LABEL } from './categoryLabels'

const input = 'control-rinde focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta'
const etiqueta = 'block min-w-0 text-sm font-semibold'
type Clave = 'productA' | 'productB'

interface Props {
  initialProducts?: readonly Partial<ProductInput>[]
  onSave?: (products: ManualCompareInput, category: Category) => Promise<void>
}

/** Costo por unidad en vivo de un producto (solo si sus datos son válidos). */
function CostoVivo({ p }: { p: Partial<ProductInput> | undefined }) {
  const { price, quantity, unit } = p ?? {}
  if (!(typeof price === 'number' && price > 0 && typeof quantity === 'number' && quantity > 0 && unit)) {
    return <p className="text-sm text-gris">Completa precio y cantidad.</p>
  }
  return (
    <p className="precio text-base text-tinta">
      {costoUnitario(price / quantity)} <span className="text-sm text-gris">por {UNIDAD_SINGULAR[unit]}</span>
    </p>
  )
}

// Entrada: productos manuales o extraídos. Proceso: validar y calcular. Salida: veredicto y guardado opcional.
export function ManualCompareForm({ initialProducts, onSave }: Props) {
  const [category, setCategory] = useState<Category>('otro')
  const { register, control, handleSubmit, formState, setError, clearErrors, getValues, reset } = useForm<ManualCompareInput>({
    resolver: zodResolver(manualCompareSchema),
    defaultValues: {
      productA: { unit: 'g', ...initialProducts?.[0] },
      productB: { unit: 'g', ...initialProducts?.[1] },
    },
    mode: 'onChange',
  })
  const valores = useWatch({ control })
  const validated = manualCompareSchema.safeParse(valores)
  const result = validated.success ? calculateRealCost(validated.data.productA, validated.data.productB) : null
  const error = (k: Clave, n: keyof ProductInput) => formState.errors[k]?.[n]?.message

  const intercambiar = () => {
    const v = getValues()
    reset({ productA: v.productB, productB: v.productA }, { keepDefaultValues: true })
  }

  const save = handleSubmit(async (products) => {
    clearErrors('root.save')
    try {
      await onSave?.(products, category)
    } catch (e) {
      setError('root.save', { message: e instanceof Error ? e.message : 'No se pudo guardar la comparación.' })
    }
  })

  return (
    <form noValidate onSubmit={save} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="titular text-2xl">Comparar productos</h2>
        <div className="flex gap-2">
          <button type="button" onClick={intercambiar} className="min-h-11 rounded-xl border border-borde bg-white px-3 text-sm font-semibold hover:bg-niebla inline-flex items-center gap-1.5"><ArrowLeftRight aria-hidden="true" size={16} /> Intercambiar</button>
          <button type="button" onClick={() => reset({ productA: { unit: 'g' }, productB: { unit: 'g' } })} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-gris hover:bg-white inline-flex items-center gap-1.5"><Eraser aria-hidden="true" size={16} /> Limpiar</button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {(['productA', 'productB'] as const).map((key) => {
          const letra = key === 'productA' ? 'A' : 'B'
          return (
            <fieldset key={key} className="panel-rinde min-w-0 space-y-3 shadow-sm">
              <legend className="sr-only">Producto {letra}</legend>
              <div aria-hidden="true" className="flex items-center justify-between gap-2">
                <span className="titular rounded-md bg-percha px-2 py-1 text-sm">Producto {letra}</span>
                <CostoVivo p={valores[key] as Partial<ProductInput> | undefined} />
              </div>
              <label className={etiqueta}>
                Nombre
                <input className={input} type="text" maxLength={120} placeholder="Ej.: Detergente 1 kg"
                  aria-invalid={Boolean(error(key, 'product_name'))} {...register(`${key}.product_name`)} />
                {error(key, 'product_name') && <span className="text-aviso">{error(key, 'product_name')}</span>}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className={etiqueta}>
                  Precio (USD)
                  <span className="relative block">
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-gris">$</span>
                    <input className={`${input} pl-7`} type="number" step="any" inputMode="decimal" min="0"
                      aria-invalid={Boolean(error(key, 'price'))} {...register(`${key}.price`, { valueAsNumber: true })} />
                  </span>
                  {error(key, 'price') && <span className="text-aviso">{error(key, 'price')}</span>}
                </label>
                <label className={etiqueta}>
                  Cantidad
                  <input className={input} type="number" step="any" inputMode="decimal" min="0"
                    aria-invalid={Boolean(error(key, 'quantity'))} {...register(`${key}.quantity`, { valueAsNumber: true })} />
                  {error(key, 'quantity') && <span className="text-aviso">{error(key, 'quantity')}</span>}
                </label>
              </div>
              <label className={etiqueta}>
                Unidad
                <select className={input} aria-invalid={Boolean(error(key, 'unit'))} {...register(`${key}.unit`)}>
                  {UNITS.map((unit) => <option key={unit} value={unit}>{UNIDAD_OPCION[unit]}</option>)}
                </select>
                {error(key, 'unit') && <span className="text-aviso">{error(key, 'unit')}</span>}
              </label>
            </fieldset>
          )
        })}
      </div>
      <div aria-live="polite">
        {result?.ok && <ComparisonCard result={result} />}
        {result && !result.ok && <p className="rounded-xl bg-white p-3 text-aviso">{result.message}</p>}
      </div>
      {onSave && (
        <div className="panel-rinde grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className={etiqueta}>
            Categoría de la comparación
            <select aria-label="Categoría de la comparación" className={input} value={category}
              onChange={(event) => setCategory(categorySchema.parse(event.target.value))}>
              {CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>)}
            </select>
          </label>
          <button type="submit" disabled={!result?.ok || formState.isSubmitting} className="boton-rinde min-h-12 sm:w-auto sm:px-8">
            {formState.isSubmitting ? 'Guardando…' : 'Guardar comparación'}
          </button>
        </div>
      )}
      {formState.errors.root?.save?.message && <p role="alert" className="text-oferta">{formState.errors.root.save.message}</p>}
      {formState.isSubmitSuccessful && <p role="status" className="text-rinde">Comparación guardada.</p>}
    </form>
  )
}
