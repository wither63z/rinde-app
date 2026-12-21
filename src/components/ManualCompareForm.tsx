import ArrowLeftRight from 'lucide-react/icons/arrow-left-right'
import Eraser from 'lucide-react/icons/eraser'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm, useWatch } from 'react-hook-form'
import { borrarBorrador, guardarBorrador, leerBorrador } from '../services/borradorManual'
import { ivaPreferido } from '../services/preferenciasLocal'
import { ajustesDesde, evaluarConAjustes, type AjustesProducto } from '../lib/ajustesProducto'
import { UNIDAD_SINGULAR } from '../lib/etiquetas'
import { costoUnitario, dinero } from '../lib/formato'
import { rellenarNombres } from '../lib/nombresManual'
import { unidadBase } from '../lib/unidadesEcuador'
import { CATEGORIES, categorySchema, manualCompareSchema, type Category, type ManualCompareInput, type ProductInput } from '../schemas/rinde.schemas'
import { BarraDeshacer } from './BarraDeshacer'
import { CampoProductoManual, inputManual } from './CampoProductoManual'
import { ResultadoComparacion } from './ResultadoComparacion'
import { vibrar } from '../services/vibracion'
import { CATEGORY_LABEL } from './categoryLabels'

type Clave = 'productA' | 'productB'
type Par = { A: AjustesProducto; B: AjustesProducto }
// Los nombres vacíos pasan como «Producto A/B»: precio y cantidad bastan para el resultado.
const conNombres = z.preprocess(rellenarNombres, manualCompareSchema) as unknown as typeof manualCompareSchema

interface Props {
  initialCategory?: Category
  initialProducts?: readonly Partial<ProductInput>[]
  onSave?: (products: ManualCompareInput, category: Category) => Promise<void>
}

// Entrada: productos manuales o extraídos. Proceso: validar y evaluar con unidad local, IVA y promo. Salida: veredicto y guardado opcional.
export function ManualCompareForm({ initialProducts, initialCategory, onSave }: Props) {
  // Lo que viene del Escáner manda; si no, se recupera el borrador del pasillo.
  const [inicial] = useState(() => (initialProducts?.length ? initialProducts : (() => { const b = leerBorrador(); return b ? [b.productA, b.productB] : undefined })()))
  const [category, setCategory] = useState<Category>(initialCategory ?? 'otro')
  const [deshacer, setDeshacer] = useState<{ valores: ManualCompareInput; ajustes: Par } | null>(null)
  const [ajustes, setAjustes] = useState<Par>(() => {
    // El historial guarda precios finales. Evitar que se vuelva a sumar el IVA.
    const iva = initialCategory ? undefined : ivaPreferido()
    return { A: ajustesDesde(inicial?.[0]?.unit, iva), B: ajustesDesde(inicial?.[1]?.unit, iva) }
  })
  const { register, control, handleSubmit, formState, setError, clearErrors, getValues, reset, setValue } = useForm<ManualCompareInput>({
    resolver: zodResolver(conNombres),
    defaultValues: {
      productA: { ...inicial?.[0], unit: unidadBase(ajustes.A.unidad) },
      productB: { ...inicial?.[1], unit: unidadBase(ajustes.B.unidad) },
    },
    mode: 'onChange',
  })
  const valores = useWatch({ control })
  useEffect(() => { guardarBorrador(valores) }, [valores])
  const validado = conNombres.safeParse(valores)
  const ev = validado.success ? evaluarConAjustes({ A: validado.data.productA, B: validado.data.productB }, ajustes) : null
  const errores = (k: Clave) => {
    const e = formState.errors[k]
    return { product_name: e?.product_name?.message, price: e?.price?.message, quantity: e?.quantity?.message, unit: e?.unit?.message }
  }
  const costo = (lado: 'a' | 'b') => (ev?.ok ? { valor: costoUnitario(ev[lado].costoUnitario), unidad: UNIDAD_SINGULAR[ev.unit] } : null)

  const cambiarAjustes = (lado: 'A' | 'B', nuevo: AjustesProducto) => {
    setAjustes((previo) => ({ ...previo, [lado]: nuevo }))
    setValue(lado === 'A' ? 'productA.unit' : 'productB.unit', unidadBase(nuevo.unidad), { shouldValidate: true })
  }

  function sumarPrecio(clave: Clave, centavos: number) {
    const precio = getValues(clave).price
    const base = Number.isFinite(precio) ? Math.round(precio * 100) : 0
    setValue(`${clave}.price`, (base + centavos) / 100, { shouldValidate: true, shouldDirty: true })
  }

  const intercambiar = () => {
    const v = getValues()
    reset({ productA: v.productB, productB: v.productA }, { keepDefaultValues: true })
    setAjustes(({ A, B }) => ({ A: B, B: A }))
  }

  const limpiar = () => {
    setDeshacer({ valores: getValues(), ajustes })
    borrarBorrador()
    reset({ productA: { unit: 'g' }, productB: { unit: 'g' } })
    setAjustes({ A: ajustesDesde('g', ivaPreferido()), B: ajustesDesde('g', ivaPreferido()) })
  }

  const cerrarDeshacer = useCallback(() => setDeshacer(null), [])

  const save = handleSubmit(async () => {
    clearErrors('root.save')
    if (!ev?.ok) return
    try {
      await onSave?.({ productA: ev.a.compra, productB: ev.b.compra }, category)
      borrarBorrador()
      vibrar('exito')
    } catch (e) {
      vibrar('aviso')
      setError('root.save', { message: e instanceof Error ? e.message : 'No se pudo guardar la comparación.' })
    }
  })

  return (
    <form noValidate onSubmit={save} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="titular text-2xl">Comparar productos</h2>
        <div className="flex gap-2">
          <button type="button" onClick={intercambiar} className="min-h-11 rounded-xl border border-borde bg-white px-3 text-sm font-semibold hover:bg-niebla inline-flex items-center gap-1.5"><ArrowLeftRight aria-hidden="true" size={16} /> Intercambiar</button>
          <button type="button" onClick={limpiar} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-gris hover:bg-white inline-flex items-center gap-1.5"><Eraser aria-hidden="true" size={16} /> Limpiar</button>
        </div>
      </div>
      <BarraDeshacer mensaje={deshacer ? 'Borraste los dos productos.' : null} onCerrar={cerrarDeshacer}
        onDeshacer={() => { if (!deshacer) return; reset(deshacer.valores); setAjustes(deshacer.ajustes); setDeshacer(null) }} />
      <div className="grid gap-4 md:grid-cols-2">
        <CampoProductoManual clave="productA" register={register} onSumar={sumarPrecio} errores={errores('productA')} ajustes={ajustes.A}
          onAjustes={(n) => cambiarAjustes('A', n)} costo={costo('a')} />
        <CampoProductoManual clave="productB" register={register} onSumar={sumarPrecio} errores={errores('productB')} ajustes={ajustes.B}
          onAjustes={(n) => cambiarAjustes('B', n)} costo={costo('b')} />
      </div>
      <div aria-live="polite" className="space-y-2">
        {ev?.ok && <ResultadoComparacion estado={{ tipo: 'listo', comparacion: ev.comparacion, lados: ev }} />}
        {ev?.ok && ev.proyeccion4Compras > 0 && (
          <p className="panel-rinde text-sm text-tinta">
            En 4 compras ahorras <strong className="precio text-rinde">{dinero(ev.proyeccion4Compras)}</strong> con el producto {ev.ganador}.
          </p>
        )}
        {ev && !ev.ok && <ResultadoComparacion estado={{ tipo: 'invalido', mensaje: ev.mensaje }} />}
      </div>
      {onSave && (
        <div className="panel-rinde grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block min-w-0 text-sm font-semibold">
            Categoría de la comparación
            <select aria-label="Categoría de la comparación" className={inputManual} value={category}
              onChange={(event) => setCategory(categorySchema.parse(event.target.value))}>
              {CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>)}
            </select>
          </label>
          <button type="submit" disabled={!ev?.ok || formState.isSubmitting} className="boton-rinde min-h-12 sm:w-auto sm:px-8">
            {formState.isSubmitting ? 'Guardando…' : 'Guardar comparación'}
          </button>
        </div>
      )}
      {formState.errors.root?.save?.message && <p role="alert" className="text-oferta">{formState.errors.root.save.message}</p>}
      {formState.isSubmitSuccessful && <p role="status" className="text-rinde">Comparación guardada.</p>}
    </form>
  )
}
