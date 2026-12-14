import { useState } from 'react'
import { FILTROS_MURO, filtrarMuro, type FiltroMuro, type ItemMuro } from '../../lib/radarNotificaciones'
import type { Boletin } from '../../schemas/boletin.schemas'
import type { PriceAlert } from '../../types/repositorio'
import { TarjetaAlerta, TarjetaBoletin } from './TarjetasMuro'

const NOMBRE: Record<FiltroMuro, string> = { todas: 'Todas', ofertas: 'Ofertas', engaños: 'Engaños', trae_menos: 'Trae menos', boletin_ia: 'Boletín' }

/** Muro del Radar: boletín arriba y reportes comunitarios, con filtro por tipo. Solo props. */
export function MuroRadar({ alertas, boletin, moderar, ocupado, onVerificar, error }: {
  alertas: readonly PriceAlert[]; boletin: Boletin | null; moderar: boolean; ocupado: string | null
  onVerificar: (id: string) => void; error: string
}) {
  const [filtro, setFiltro] = useState<FiltroMuro>('todas')
  const items: ItemMuro[] = [
    ...(boletin?.notas.map((nota) => ({ tipo: 'boletin', nota }) as const) ?? []),
    ...alertas.map((alerta) => ({ tipo: 'alerta', alerta }) as const),
  ]
  const visibles = filtrarMuro(items, filtro)
  return (
    <section className="space-y-3" aria-labelledby="muro-radar">
      <h3 id="muro-radar" className="titular text-lg">{moderar ? 'Muro y reportes para moderar' : 'Muro del Radar'}</h3>
      <div role="group" aria-label="Filtrar el muro" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTROS_MURO.map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${filtro === f ? 'border-tinta bg-tinta text-white' : 'border-borde-control bg-white text-tinta'}`}>
            {NOMBRE[f]}
          </button>
        ))}
      </div>
      {visibles.length === 0 && <p className="panel-rinde text-gris">No hay nada para mostrar con este filtro.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {visibles.map((i) => i.tipo === 'boletin'
          ? <TarjetaBoletin key={i.nota.id} nota={i.nota} origen={boletin?.origen ?? 'local'} />
          : <TarjetaAlerta key={i.alerta.id} alerta={i.alerta} moderar={moderar} ocupado={ocupado} onVerificar={onVerificar} />)}
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
