import { TecladoDecimal } from './Decimal'
import { CompararRendimiento } from './CompararRendimiento'
import { requiereRendimiento, SIN_RENDIMIENTO, type Rendimiento } from './rendimiento'
import ArrowLeftRight from 'lucide-react/icons/arrow-left-right'
import Eraser from 'lucide-react/icons/eraser'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { borrarBorrador, leerBorrador } from '../services/borradorManual'
import { ivaPreferido } from '../services/preferenciasLocal'
import { evaluarAfiliacion, guardarManual, recuperar, type Ajuste, type Par } from './afiliacion'
import { ajustesDesde } from '../lib/ajustesProducto'
import { UNIDAD_SINGULAR } from '../lib/etiquetas'
import { costoUnitario, dinero } from '../lib/formato'
import { unidadBase } from '../lib/unidadesEcuador'
import type { Category, ManualCompareInput, ProductInput } from '../schemas/rinde.schemas'
import { conNombres, normalizarManual, resolverManual, type EntradaManual } from './cantidadManual'
import { BarraDeshacer } from './BarraDeshacer'
import { CampoProductoManual } from './CampoProductoManual'
import { ResultadoComparacion } from './ResultadoComparacion'
import { vibrar } from '../services/vibracion'
import { GuardarManual } from './GuardarManual'
import type { PlantillaManual } from '../types/navegacion'

type Clave = 'productA' | 'productB'

interface Props {
  initialCategory?: Category
  initialTemplate?: PlantillaManual
  initialProducts?: readonly Partial<ProductInput>[]
  onSave?: (products: ManualCompareInput, category: Category) => Promise<void>
}

// Entrada: productos manuales o extraídos. Proceso: validar y evaluar con unidad local, IVA y promo. Salida: veredicto y guardado opcional.
export function ManualCompareForm({ initialProducts, initialCategory, initialTemplate, onSave }: Props) {
  // Lo que viene del Escáner manda; si no, se recupera el borrador del pasillo.
  const [inicial] = useState(() => (initialProducts?.length ? initialProducts : (() => { const b = leerBorrador(); return b ? [b.productA, b.productB] : undefined })()))
  const [category, setCategory] = useState<Category>(initialCategory ?? 'otro')
  const [deshacer, setDeshacer] = useState<{ valores: EntradaManual; ajustes: Par; rendimiento: Rendimiento } | null>(null)
  const [ajustes, setAjustes] = useState<Par>(() => {
    // El historial guarda precios finales. Evitar que se vuelva a sumar el IVA.
    const iva = initialCategory ? undefined : ivaPreferido()
    const A = ajustesDesde(inicial?.[0]?.unit, iva)
    const B = ajustesDesde(inicial?.[1]?.unit, iva)
    if (initialProducts?.length) return { A, B }
    const a = recuperar('A', A)
    return { A: initialTemplate === '3x2' && !inicial ? { ...a, promo: { tipo: '3x2' } } : a, B: recuperar('B', B) }
  })
  const { register, control, handleSubmit, formState, setError, clearErrors, getValues, reset, setValue } = useForm<EntradaManual, unknown, ManualCompareInput>({
    resolver: resolverManual(ajustes),
    defaultValues: {
      productA: { ...inicial?.[0], unit: unidadBase(ajustes.A.unidad) },
      productB: { ...inicial?.[1], unit: unidadBase(ajustes.B.unidad) },
    },
    mode: 'onChange',
  })
  const entradas = useWatch({ control })
  // Guardar/evaluar únicamente lo confirmado; el texto pendiente vive en el propio formulario.
  const valores = useMemo(() => normalizarManual(entradas, ajustes), [entradas, ajustes])
  useEffect(() => { guardarManual(valores, ajustes) }, [valores, ajustes])
  const [rendimiento, cambiar] = useState(() => initialTemplate === 'usos' ? { ...SIN_RENDIMIENTO, base: 'usos' as const } : SIN_RENDIMIENTO)
  const a = valores.productA ?? {}
  const b = valores.productB ?? {}
  const estimado = rendimiento.base !== 'contenido' || requiereRendimiento(a, b, ajustes)
  const validado = conNombres.safeParse(valores)
  const ev = !estimado && validado.success ? evaluarAfiliacion({ A: validado.data.productA, B: validado.data.productB }, ajustes) : null
  const errores = (k: Clave) => {
    const e = formState.errors[k]
    return { product_name: e?.product_name?.message, price: e?.price?.message, quantity: e?.quantity?.message, unit: estimado ? undefined : e?.unit?.message }
  }
  const costo = (lado: 'a' | 'b') => (ev?.ok ? { valor: costoUnitario(ev[lado].costoUnitario), unidad: UNIDAD_SINGULAR[ev.unit] } : null)
  const cambiarAjustes = (lado: 'A' | 'B', nuevo: Ajuste) => {
    setAjustes((previo) => ({ ...previo, [lado]: nuevo }))
    setValue(lado === 'A' ? 'productA.unit' : 'productB.unit', unidadBase(nuevo.unidad), { shouldValidate: true })
  }

  function sumarPrecio(clave: Clave, centavos: number) {
    const precio = getValues(clave).price
    const base = Number.isFinite(precio) ? Math.round(precio * 100) : 0
    setValue(`${clave}.price`, (base + centavos) / 100, { shouldValidate: true, shouldDirty: true })
  }

  const intercambiar = () => {
    cambiar(r => ({ ...r, A: r.B, B: r.A }))
    const v = getValues()
    reset({ productA: v.productB, productB: v.productA }, { keepDefaultValues: true, keepFieldsRef: true })
    setAjustes(({ A, B }) => ({ A: B, B: A }))
  }

  const limpiar = () => {
    const v = getValues()
    setDeshacer({ valores: { productA: { ...v.productA }, productB: { ...v.productB } }, ajustes, rendimiento })
    cambiar(SIN_RENDIMIENTO)
    borrarBorrador()
    // Conserva las referencias para vaciar también los inputs registrados que no tienen valor.
    reset({ productA: { unit: 'g' }, productB: { unit: 'g' } }, { keepFieldsRef: true })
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
      setError('root.save', { message: e instanceof Error ? e.message : 'No se guardó la comparación. Intenta otra vez.' })
    }
  })

  return (
    <form noValidate onSubmit={estimado ? e => e.preventDefault() : save} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="titular text-2xl">Comparar productos</h2>
        <div className="flex gap-2">
          <button type="button" onClick={intercambiar} className="min-h-11 rounded-xl border border-borde bg-white px-3 text-sm font-semibold hover:bg-niebla inline-flex items-center gap-1.5"><ArrowLeftRight aria-hidden="true" size={16} /> Intercambiar</button>
          <button type="button" onClick={limpiar} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-gris hover:bg-white inline-flex items-center gap-1.5"><Eraser aria-hidden="true" size={16} /> Limpiar</button>
        </div>
      </div>
      <TecladoDecimal>
      <BarraDeshacer mensaje={deshacer ? 'Quitaste los dos productos del formulario.' : null} onCerrar={cerrarDeshacer}
        onDeshacer={() => { if (!deshacer) return; reset(deshacer.valores, { keepFieldsRef: true }); setAjustes(deshacer.ajustes); cambiar(deshacer.rendimiento); setDeshacer(null) }} />
      <div className="grid gap-4 md:grid-cols-2">
        <CampoProductoManual clave="productA" entrada={entradas.productA?.quantity} cantidad={a.quantity} abrirAjustes={initialTemplate === '3x2'} onCantidad={n => setValue('productA.quantity', n, { shouldValidate: true })} register={register} onSumar={sumarPrecio} errores={errores('productA')} ajustes={ajustes.A}
          onAjustes={(n) => cambiarAjustes('A', n)} costo={costo('a')} compra={ev?.ok ? ev.a.compra : undefined} />
        <CampoProductoManual clave="productB" entrada={entradas.productB?.quantity} cantidad={b.quantity} onCantidad={n => setValue('productB.quantity', n, { shouldValidate: true })} register={register} onSumar={sumarPrecio} errores={errores('productB')} ajustes={ajustes.B}
          onAjustes={(n) => cambiarAjustes('B', n)} costo={costo('b')} compra={ev?.ok ? ev.b.compra : undefined} />
      </div>
      <CompararRendimiento a={a} b={b} ajustes={ajustes} valor={rendimiento} cambiar={cambiar} />
      <div aria-live="polite" className="space-y-2">
        {ev?.ok && <ResultadoComparacion estado={{ tipo: 'listo', comparacion: ev.comparacion, lados: ev }} />}
        {ev?.ok && ev.proyeccion4Compras > 0 && (
          <p className="panel-rinde text-sm text-tinta">
            Por la misma cantidad, en 4 compras ahorras <strong className="precio text-rinde">{dinero(ev.proyeccion4Compras)}</strong> con el producto {ev.ganador}.
          </p>
        )}
        {ev && !ev.ok && <ResultadoComparacion estado={{ tipo: 'invalido', mensaje: ev.mensaje }} />}
      </div>
      {!estimado && onSave && <GuardarManual category={category} setCategory={setCategory} valido={!!ev?.ok} guardando={formState.isSubmitting} />}
      {formState.errors.root?.save?.message && <p role="alert" className="text-oferta">{formState.errors.root.save.message}</p>}
      {!estimado && formState.isSubmitSuccessful && <p role="status" className="text-rinde">Comparación guardada.</p>}
      </TecladoDecimal>
    </form>
  )
}
