import { BorrarComparacion } from './BorrarComparacion'
import RotateCcw from 'lucide-react/icons/rotate-ccw'
import { useState } from 'react'
import { calculateRealCost } from '../../lib/calculateRealCost'
import { matchesSearch } from '../../lib/normalizeText'
import { CATEGORIES, categorySchema, type Category } from '../../schemas/rinde.schemas'
import type { Scan } from '../../types/repositorio'
import { CATEGORY_LABEL } from '../categoryLabels'
import { SmartSavingsIllustration } from '../illustrations'
import { ResultadoComparacion } from '../ResultadoComparacion'

interface Props {
  historial: readonly Scan[]
  consulta: string
  onEscanear: () => void
  onBorrar: (id: string) => Promise<void>
  onComparar: (registro: Scan) => void
}

/** Entrada: historial y búsqueda · Proceso: combinar filtros · Salida: comparaciones reutilizables. */
export function HistorialComparaciones({ historial, consulta, onEscanear, onComparar, onBorrar }: Props) {
  const [categoria, elegir] = useState<Category | ''>('')
  const visibles = historial.filter(({ category, product_a, product_b }) =>
    (!categoria || (category ?? 'otro') === categoria) &&
    matchesSearch(`${product_a.product_name} ${product_b.product_name}`, consulta))

  return (
    <section className="space-y-3" aria-labelledby="historial-radar">
      <h3 className="titular text-lg" id="historial-radar">Historial de comparaciones</h3>
      {historial.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border-y border-borde py-4 text-center">
          <SmartSavingsIllustration size={120} />
          <p className="text-gris">Aquí verás las comparaciones que guardes.</p>
          <button type="button" className="boton-rinde" onClick={onEscanear}>Compara tu primer producto</button>
        </div>
      ) : (
        <label className="block text-sm font-medium">Categoría del historial
          <select className="control-rinde" value={categoria}
            onChange={({ target }) => elegir(target.value ? categorySchema.parse(target.value) : '')}>
            <option value="">Todas</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </label>
      )}
      {historial.length > 0 && !visibles.length && (
        <p role="status" className="border-y border-borde py-4 text-center text-gris">Prueba otra categoría o cambia la búsqueda.</p>
      )}
      {visibles.map((registro, indice) => {
        const { product_a: a, product_b: b } = registro
        const resultado = calculateRealCost(a, b)
        return (
          <article key={registro.id}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gris">{CATEGORY_LABEL[registro.category ?? 'otro']}</span>
              <BorrarComparacion nombre={`${a.product_name} y ${b.product_name}, comparación ${indice + 1}`}
                onBorrar={() => onBorrar(registro.id)} />
            </div>
            <ResultadoComparacion estado={resultado.ok
              ? { tipo: 'listo', comparacion: resultado }
              : { tipo: 'invalido', mensaje: resultado.message }} />
            <button type="button" onClick={() => onComparar(registro)}
              aria-label={`Volver a comparar ${a.product_name} y ${b.product_name}, comparación ${indice + 1}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 font-semibold underline underline-offset-4">
              <RotateCcw size={18} aria-hidden="true" /> Volver a comparar
            </button>
          </article>
        )
      })}
    </section>
  )
}
