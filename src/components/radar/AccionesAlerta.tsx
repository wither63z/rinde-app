import EyeOff from 'lucide-react/icons/eye-off'
import Share2 from 'lucide-react/icons/share-2'
import type { PriceAlert } from '../../types/repositorio'

/** Acciones discretas de un reporte: compartir (solo verificados) y «Ya no es así» (oculta en este dispositivo). */
export function AccionesAlerta({ alerta, onDescartar, onCompartir }: {
  alerta: PriceAlert; onDescartar?: (id: string) => void; onCompartir?: (alerta: PriceAlert) => void
}) {
  if (!onDescartar && !onCompartir) return null
  return (
    <div className="mt-2 flex flex-wrap gap-x-4">
      {onCompartir && alerta.status === 'verificado' && (
        <button type="button" onClick={() => onCompartir(alerta)} aria-label={`Compartir tarjeta de ${alerta.product_name}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-tinta underline focus-visible:outline-2">
          <Share2 aria-hidden="true" size={16} /> Compartir tarjeta
        </button>
      )}
      {onDescartar && (
        <button type="button" onClick={() => onDescartar(alerta.id)} aria-label={`Ya no es así: ocultar el reporte de ${alerta.product_name}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gris underline focus-visible:outline-2">
          <EyeOff aria-hidden="true" size={16} /> Ya no es así
        </button>
      )}
    </div>
  )
}
