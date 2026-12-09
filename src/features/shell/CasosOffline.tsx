import ChevronsRight from 'lucide-react/icons/chevrons-right'
import { CompareDuelIllustration } from '../../components/illustrations'
import { calculateRealCost, verdictText } from '../../lib/calculateRealCost'
import { offlineComparisons } from '../../data/offlineComparisons'
import type { ProductInput } from '../../schemas/rinde.schemas'

/** Casos de demostración (ficticios) en carrusel: funcionan sin red ni IA. */
export function CasosOffline({ onProbar }: { onProbar: (productos: ProductInput[]) => void }) {
  return (
    <section aria-labelledby="casos-offline" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CompareDuelIllustration size={56} className="shrink-0" />
          <h2 id="casos-offline" className="titular text-xl">Casos sin internet</h2>
        </div>
        <p className="flex items-center gap-1 text-sm text-gris lg:hidden">Desliza <ChevronsRight aria-hidden="true" size={16} /></p>
      </div>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {offlineComparisons.map((c) => {
          const r = calculateRealCost(c.productA, c.productB)
          return (
            <li key={c.id} className="w-[80%] shrink-0 snap-start lg:w-full">
              <article className="flex h-full flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)]">
                <p className="text-sm font-medium text-gris">{c.title}</p>
                <p className={`precio text-xl ${r.ok ? 'text-rinde' : 'text-oferta'}`}>{r.ok ? verdictText(r) : r.message}</p>
                <button
                  type="button"
                  aria-label={`Probar ejemplo: ${c.title}`}
                  onClick={() => onProbar([c.productA, c.productB])}
                  className="mt-auto min-h-11 rounded-xl bg-niebla font-semibold text-tinta"
                >
                  Probar ejemplo
                </button>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
