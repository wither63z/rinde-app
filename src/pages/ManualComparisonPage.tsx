import { ManualCompareForm } from '../components/ManualCompareForm'
import { calculateRealCost } from '../lib/calculateRealCost'
import type { Category, ManualCompareInput, ProductInput } from '../schemas/rinde.schemas'
import { obtenerRepositorio } from '../services/repositorio'

export function ManualComparisonPage({ initialProducts, initialCategory }: {
  initialCategory?: Category
  initialProducts?: readonly Partial<ProductInput>[]
}) {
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
      throw new Error('No se pudo guardar la comparación. Si usas Supabase, comprueba que tu sesión esté activa.')
    }
  }

  return <ManualCompareForm initialProducts={initialProducts} initialCategory={initialCategory} onSave={save} />
}
