import { useState } from 'react'
import Trash2 from 'lucide-react/icons/trash-2'
import Clock from 'lucide-react/icons/clock'
import CircleCheck from 'lucide-react/icons/circle-check'
import type { MiReporte } from './misReportesLocal'

/**
 * Entrada: reportes enviados desde este dispositivo · Salida: su estado visible.
 * Quien aporta sabe que su reporte llegó y qué falta para que se publique. Solo props.
 */
export function MisReportes({ reportes, retirar }: { reportes: readonly MiReporte[]; retirar: (id: string) => Promise<void> }) {
  const [elegido, elegir] = useState<string | null>(null)
  const [ocupado, esperar] = useState(false)
  const [error, avisar] = useState('')
  async function confirmar(id: string) {
    esperar(true)
    try { await retirar(id) }
    catch { avisar('No se pudo retirar el reporte. Revisa tu conexión. Si sigue en revisión, puede que necesites ayuda de un inspector.') }
    finally { esperar(false); elegir(null) }
  }
  if (reportes.length === 0) return null
  return (
    <section aria-labelledby="mis-reportes" className="panel-rinde space-y-2">
      <h3 id="mis-reportes" className="titular text-lg">Tus reportes</h3>
      <ul className="divide-y divide-borde">
        {reportes.map((r, indice) => {
          const verificado = r.status === 'verificado'
          return (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="font-medium">{r.product_name}</span>
              <span className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${verificado ? 'text-rinde' : 'text-tinta'}`}>
                {verificado
                  ? <><CircleCheck aria-hidden="true" size={16} /> Publicado</>
                  : <><Clock aria-hidden="true" size={16} /> En revisión</>}
              </span>
              {r.status === 'pendiente' && (elegido === r.id ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" disabled={ocupado} className="min-h-11 font-semibold text-oferta"
                    onClick={() => void confirmar(r.id)}>Sí, retirar</button>
                  <button type="button" disabled={ocupado} className="min-h-11" onClick={() => elegir(null)}>Cancelar</button>
                </div>
              ) : (
                <button type="button" disabled={ocupado} className="inline-flex min-h-11 items-center gap-2 font-semibold"
                  aria-label={`Retirar reporte de ${r.product_name}, reporte ${indice + 1}`}
                  onClick={() => { avisar(''); elegir(r.id) }}>
                  <Trash2 aria-hidden="true" size={18} /> Retirar reporte
                </button>
              ))}
            </li>
          )
        })}
      </ul>
      {error && <p role="alert">{error}</p>}
      <p className="text-sm text-gris">Un inspector revisa cada reporte antes de publicarlo en el muro.</p>
    </section>
  )
}
