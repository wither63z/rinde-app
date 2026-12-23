import ChevronRight from 'lucide-react/icons/chevron-right'
import type { PlantillaManual } from '../../types/navegacion'

const PLANTILLAS = [
  { id: 'precios', titulo: 'Comparar precios', ayuda: 'Escribe los precios y las cantidades para comparar lo que pagas por la misma cantidad.' },
  { id: '3x2', titulo: 'Revisar un 3×2', ayuda: 'Llevas 3 y pagas 2. Si ya tienes una comparación, elige el 3×2 en la promoción del producto A.' },
  { id: 'usos', titulo: 'Comparar por uso', ayuda: 'Anota el precio y cuántos usos rinde cada envase. El costo por uso es aproximado.' },
] as const satisfies readonly { id: PlantillaManual; titulo: string; ayuda: string }[]

/** Atajos de trabajo con datos propios: no cargan nombres, precios ni fotos de ejemplo. */
export function CasosOffline({ onAbrir }: { onAbrir: (plantilla: PlantillaManual) => void }) {
  return (
    <section aria-labelledby="casos-offline" className="space-y-3">
      <div className="space-y-1">
        <h2 id="casos-offline" className="titular text-xl">Sin internet puedes</h2>
        <p className="text-sm text-gris">Estos cálculos funcionan sin conexión si ya abriste Rinde. Leer fotos sí requiere internet.</p>
      </div>
      <ul className="grid gap-2">
        {PLANTILLAS.map(({ id, titulo, ayuda }) => (
          <li key={id}>
            <button type="button" aria-label={titulo} aria-describedby={`plantilla-${id}`} onClick={() => onAbrir(id)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-white p-3 text-left text-tinta shadow-[0_0_0_1px_var(--color-borde)]">
              <span className="min-w-0">
                <span className="block font-semibold">{titulo}</span>
                <span id={`plantilla-${id}`} className="block text-sm text-gris">{ayuda}</span>
              </span>
              <ChevronRight aria-hidden="true" size={18} className="shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
