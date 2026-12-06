import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { calculateRealCost } from '../lib/calculateRealCost'
import { CATEGORIES, categorySchema, manualCompareSchema, UNITS, type Category, type ManualCompareInput, type ProductInput } from '../schemas/rinde.schemas'
import { ComparisonCard } from './ComparisonCard'
import { CATEGORY_LABEL } from './categoryLabels'

const input = 'control-rinde'
const fields = [
  ['product_name', 'Nombre', 'text'],
  ['price', 'Precio (USD)', 'number'],
  ['quantity', 'Cantidad', 'number'],
] as const

interface Props {
  initialProducts?: readonly Partial<ProductInput>[]
  onSave?: (products: ManualCompareInput, category: Category) => Promise<void>
}

// Entrada: productos manuales o extraídos. Proceso: validar y calcular. Salida: veredicto y guardado opcional.
export function ManualCompareForm({ initialProducts, onSave }: Props) {
  const [category, setCategory] = useState<Category>('otro')
  const { register, control, handleSubmit, formState, setError, clearErrors } = useForm<ManualCompareInput>({
    resolver: zodResolver(manualCompareSchema),
    defaultValues: {
      productA: { unit: 'g', ...initialProducts?.[0] },
      productB: { unit: 'g', ...initialProducts?.[1] },
    },
    mode: 'onChange',
  })
  const validated = manualCompareSchema.safeParse(useWatch({ control }))
  const result = validated.success ? calculateRealCost(validated.data.productA, validated.data.productB) : null

  const save = handleSubmit(async (products) => {
    clearErrors('root.save')
    try {
      await onSave?.(products, category)
    } catch (error) {
      setError('root.save', { message: error instanceof Error ? error.message : 'No se pudo guardar la comparación.' })
    }
  })

  return (
    <form noValidate onSubmit={save} className="space-y-4">
      <h2 className="titular text-2xl">Comparar productos</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['productA', 'productB'] as const).map((key) => (
          <fieldset key={key} className="panel-rinde space-y-3">
            <legend className="titular rounded bg-percha px-2 py-1">Producto {key === 'productA' ? 'A' : 'B'}</legend>
            {fields.map(([name, label, type]) => (
              <label key={name} className="block text-sm font-medium">
                {label}
                <input
                  className={input}
                  type={type}
                  step={type === 'number' ? 'any' : undefined}
                  inputMode={type === 'number' ? 'decimal' : undefined}
                  maxLength={type === 'text' ? 120 : undefined}
                  aria-invalid={Boolean(formState.errors[key]?.[name])}
                  {...register(`${key}.${name}`, { valueAsNumber: type === 'number' })}
                />
                {formState.errors[key]?.[name]?.message && (
                  <span className="text-aviso">{formState.errors[key]?.[name]?.message}</span>
                )}
              </label>
            ))}
            <label className="block text-sm font-medium">
              Unidad
              <select className={input} aria-invalid={Boolean(formState.errors[key]?.unit)} {...register(`${key}.unit`)}>
                {UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
              </select>
              {formState.errors[key]?.unit?.message && (
                <span className="text-aviso">{formState.errors[key]?.unit?.message}</span>
              )}
            </label>
          </fieldset>
        ))}
      </div>
      <div aria-live="polite">
        {result?.ok && <ComparisonCard result={result} />}
        {result && !result.ok && <p className="text-aviso">{result.message}</p>}
      </div>
      {onSave && (
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Categoría de la comparación
            <select aria-label="Categoría de la comparación" className={input} value={category}
              onChange={(event) => setCategory(categorySchema.parse(event.target.value))}>
              {CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>)}
            </select>
          </label>
          <button type="submit" disabled={!result?.ok || formState.isSubmitting}
            className="boton-rinde">
            {formState.isSubmitting ? 'Guardando…' : 'Guardar comparación'}
          </button>
        </div>
      )}
      {formState.errors.root?.save?.message && <p role="alert">{formState.errors.root.save.message}</p>}
      {formState.isSubmitSuccessful && <p role="status">Comparación guardada.</p>}
    </form>
  )
}
