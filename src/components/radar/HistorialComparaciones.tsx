import Trash2 from 'lucide-react/icons/trash-2'
import { historialCsv } from '../../lib/exportarHistorial'
import { descargarTexto } from '../../services/descargas'
import RotateCcw from 'lucide-react/icons/rotate-ccw'
import { useEffect, useRef, useState } from 'react'
import { calculateRealCost } from '../../lib/calculateRealCost'
import { matchesSearch } from '../../lib/normalizeText'
import { CATEGORIES, categorySchema, type Category } from '../../schemas/rinde.schemas'
import type { Scan } from '../../types/repositorio'
import { CATEGORY_LABEL } from '../categoryLabels'
import { SmartSavingsIllustration } from '../illustrations'
import { ResultadoComparacion } from '../ResultadoComparacion'
import { SkeletonHistorial } from '../SkeletonSesion'

interface Props {
  quitar?: (id: string) => void
  historial: readonly Scan[] | null
  errorCarga?: boolean
  onReintentar?: () => void
  consulta: string
  enfocar?: boolean
  onEscanear: () => void
  onComparar: (registro: Scan) => void
}

/** Entrada: historial y búsqueda · Proceso: combinar filtros · Salida: comparaciones reutilizables. */
export function HistorialComparaciones({ quitar, historial, consulta, enfocar = false, errorCarga = false, onReintentar, onEscanear, onComparar }: Props) {
  const [categoria, elegir] = useState<Category | ''>('')
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (enfocar) {
      titulo.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
      titulo.current?.focus({ preventScroll: true })
    }
  }, [enfocar])
  const registros = historial ?? []
  const visibles = registros.filter(({ category, product_a, product_b }) =>
    (!categoria || (category ?? 'otro') === categoria) &&
    matchesSearch(`${product_a.product_name} ${product_b.product_name}`, consulta))

  return (
    <section className="space-y-3" aria-labelledby="historial-radar">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="titular scroll-mt-4 text-lg" id="historial-radar" ref={titulo} tabIndex={-1}>Historial de comparaciones</h3>
        {registros.length > 0 && (
          <button type="button" className="min-h-11 px-2 font-semibold underline"
            onClick={() => descargarTexto('historial.csv', historialCsv(registros), 'text/csv')}>Descargar CSV</button>
        )}
      </div>
      {errorCarga && (
        <div className="space-y-2">
          <p role="alert">{historial === null ? 'No se pudo cargar el historial.' : 'No se pudo actualizar el historial. Se muestran las comparaciones de la última consulta.'}</p>
          <button type="button" onClick={onReintentar} className="min-h-11 font-semibold underline">Reintentar historial</button>
        </div>
      )}
      {historial === null ? (!errorCarga && <SkeletonHistorial />) : registros.length === 0 ? (!errorCarga && (
        <div className="flex flex-col items-center gap-3 border-y border-borde py-4 text-center">
          <SmartSavingsIllustration size={120} />
          <p className="text-gris">Aquí verás las comparaciones que guardes.</p>
          <button type="button" className="boton-rinde" onClick={onEscanear}>Compara tu primer producto</button>
        </div>
      )) : (
        <label className="block text-sm font-medium">Categoría del historial
          <select className="control-rinde" value={categoria}
            onChange={({ target }) => elegir(target.value ? categorySchema.parse(target.value) : '')}>
            <option value="">Todas</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </label>
      )}
      {registros.length > 0 && !visibles.length && (
        <p role="status" className="border-y border-borde py-4 text-center text-gris">Prueba otra categoría o cambia la búsqueda.</p>
      )}
      {visibles.map((registro, indice) => {
        const { product_a: a, product_b: b } = registro
        const resultado = calculateRealCost(a, b)
        return (
          <article key={registro.id}>
            <p className="mb-2 text-sm font-semibold text-gris">{CATEGORY_LABEL[registro.category ?? 'otro']}</p>
            <ResultadoComparacion estado={resultado.ok
              ? { tipo: 'listo', comparacion: resultado }
              : { tipo: 'invalido', mensaje: resultado.message }} />
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" onClick={() => onComparar(registro)}
                aria-label={`Volver a comparar ${a.product_name} y ${b.product_name}, comparación ${indice + 1}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 font-semibold underline underline-offset-4">
                <RotateCcw size={18} aria-hidden="true" /> Volver a comparar
              </button>
              <button type="button" disabled={!quitar} onClick={() => quitar?.(registro.id)}
                aria-label={`Quitar ${a.product_name} y ${b.product_name}, comparación ${indice + 1}`}
                className="inline-flex min-h-11 items-center gap-1 px-2 font-semibold text-gris">
                <Trash2 aria-hidden="true" size={18} /> Quitar
              </button>
            </div>
          </article>
        )
      })}
    </section>
  )
}
