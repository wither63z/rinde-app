import Clock from 'lucide-react/icons/clock'
import CircleCheck from 'lucide-react/icons/circle-check'
import type { MiReporte } from './misReportesLocal'

/**
 * Entrada: reportes enviados desde este dispositivo · Salida: su estado visible.
 * Quien aporta sabe que su reporte llegó y qué falta para que se publique. Solo props.
 */
export function MisReportes({ reportes }: { reportes: readonly MiReporte[] }) {
  if (reportes.length === 0) return null
  return (
    <section aria-labelledby="mis-reportes" className="panel-rinde space-y-2">
      <h3 id="mis-reportes" className="titular text-lg">Tus reportes</h3>
      <ul className="space-y-2">
        {reportes.map((r) => {
          const verificado = r.status === 'verificado'
          return (
            <li key={r.id} className="flex items-start justify-between gap-3">
              <span className="font-medium">{r.product_name}</span>
              <span className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${verificado ? 'text-rinde' : 'text-tinta'}`}>
                {verificado
                  ? <><CircleCheck aria-hidden="true" size={16} /> Publicado</>
                  : <><Clock aria-hidden="true" size={16} /> En revisión</>}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-gris">Un inspector revisa cada reporte antes de publicarlo en el muro.</p>
    </section>
  )
}
