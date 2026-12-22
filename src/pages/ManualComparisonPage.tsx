import { useEffect, useRef } from 'react'
import type { PlantillaManual } from '../features/shell/CasosOffline'
import { ManualCompareForm } from '../components/ManualCompareForm'
import { calculateRealCost } from '../lib/calculateRealCost'
import type { Category, ManualCompareInput, ProductInput } from '../schemas/rinde.schemas'
import { obtenerRepositorio } from '../features/radar/repositorioRadar'

export function ManualComparisonPage({ initialProducts, initialCategory, initialTemplate }: {
  initialCategory?: Category
  initialTemplate?: PlantillaManual
  initialProducts?: readonly Partial<ProductInput>[]
}) {
  const caja = useRef<HTMLDivElement>(null)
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
  </div>
}
