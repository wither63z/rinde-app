import { useEffect, useRef, useState } from 'react'
import type { PlantillaManual } from '../types/navegacion'
import { ManualCompareForm } from '../components/ManualCompareForm'
import { calculateRealCost } from '../lib/calculateRealCost'
import type { Category, ManualCompareInput, ProductInput } from '../schemas/rinde.schemas'
import { obtenerRepositorio } from '../services/repositorio'

export function ManualComparisonPage({ initialProducts, initialCategory, initialTemplate, onAbrirHistorial }: {
  initialCategory?: Category
  initialTemplate?: PlantillaManual
  onAbrirHistorial?: () => void
  initialProducts?: readonly Partial<ProductInput>[]
}) {
  const caja = useRef<HTMLDivElement>(null)
  const [guardado, setGuardado] = useState(false)
  useEffect(() => {
    if (!initialTemplate) return
    // Enfocar después de que la navegación vuelva al inicio de la pantalla.
    const cuadro = requestAnimationFrame(() => {
      const selector = initialTemplate === 'usos' ? 'select[aria-label="Comparar por"]'
        : initialTemplate === '3x2' ? 'select[aria-label="¿Tiene promoción? Producto A"]' : 'input[name="productA.price"]'
      caja.current?.querySelector<HTMLElement>(selector)?.focus()
    })
    return () => cancelAnimationFrame(cuadro)
  }, [initialTemplate])
  async function save({ productA, productB }: ManualCompareInput, category: Category) {
    setGuardado(false)
    const result = calculateRealCost(productA, productB)
    if (!result.ok) throw new Error(result.message)
    try {
      await obtenerRepositorio().guardarEscaneo({
        product_a: productA,
        product_b: productB,
        unit: result.unit,
        winner: result.winner,
        savings_percent: result.savingsPercent,
        source: 'manual',
        category,
      })
      setGuardado(true)
    } catch {
      throw new Error('No se pudo guardar la comparación. Revisa tu conexión y vuelve a intentarlo.')
    }
  }

  return <div ref={caja} className="space-y-3">
    {initialTemplate === '3x2' && <p className="text-sm text-gris">
      Para evaluar el 3×2, elige «Lleva 3, paga 2» en el producto A. Si ya tenías datos, tu promoción no se cambia al abrir.
    </p>}
    <ManualCompareForm initialProducts={initialProducts} initialCategory={initialCategory}
      initialTemplate={initialTemplate} onSave={save} />
    {guardado && onAbrirHistorial && <button type="button" onClick={onAbrirHistorial} className="min-h-11 font-semibold underline underline-offset-4">Ver historial</button>}
  </div>
}
