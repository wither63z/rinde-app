import SearchX from 'lucide-react/icons/search-x'
import WifiOff from 'lucide-react/icons/wifi-off'
import { useMemo, useState } from 'react'
import { BarraDeshacer } from '../BarraDeshacer'
import { deduplicarAlertas } from '../../lib/deduplicarAlertas'
import { TIPO_ALERTA } from '../../lib/etiquetas'
import { contenidoAlerta } from '../../lib/tarjetaCompartir'
import { guardarDescartadas, leerDescartadas } from '../../services/alertasDescartadas'
import { AVISO_COMPARTIR, compartirTarjeta } from '../../services/compartirImagen'
import { FILTROS_MURO, esAlertaNueva, filtrarMuro, type FiltroMuro, type ItemMuro } from '../../lib/radarNotificaciones'
import type { Boletin } from '../../schemas/boletin.schemas'
import type { PriceAlert } from '../../types/repositorio'
import { TarjetaAlerta, TarjetaBoletin } from './TarjetasMuro'
import { useBoletinRotativo } from './useBoletinRotativo'
import RefreshCw from 'lucide-react/icons/refresh-cw'

const NOMBRE: Record<FiltroMuro, string> = { todas: 'Todas', ofertas: 'Ofertas', engaños: 'Engaños', trae_menos: 'Trae menos', boletin_ia: 'Boletín' }

/** Muro del Radar: boletín arriba y reportes comunitarios, con filtro por tipo. Solo props. */
export function MuroRadar({ alertas, boletin, vistoAntes = null, moderar, ocupado, onVerificar, error, estadoCarga = 'lista', onReintentar }: {
  alertas: readonly PriceAlert[]; boletin: Boletin | null; vistoAntes?: string | null; moderar: boolean; ocupado: string | null
  onVerificar: (id: string) => void; error: string
  estadoCarga?: 'cargando' | 'lista' | 'error'; onReintentar?: () => void
}) {
  const [filtro, setFiltro] = useState<FiltroMuro>('todas')
  const [descartadas, setDescartadas] = useState(leerDescartadas)
  const [deshacer, setDeshacer] = useState<string[] | null>(null)
  const [aviso, setAviso] = useState('')
  const rotativo = useBoletinRotativo(boletin?.notas ?? [])
  const grupos = useMemo(() => deduplicarAlertas(alertas), [alertas])
  const confirmaciones = new Map(grupos.map((g) => [g.alerta.id, g.confirmaciones]))
  const items: ItemMuro[] = [
    ...rotativo.visibles.map((nota) => ({ tipo: 'boletin', nota }) as const),
    ...grupos.filter((g) => !descartadas.includes(g.alerta.id)).map(({ alerta }) => ({ tipo: 'alerta', alerta }) as const),
  ]
  const fijar = (ids: string[]) => { setDescartadas(ids); guardarDescartadas(ids) }
  const descartar = (id: string) => { setDeshacer(descartadas); fijar([id, ...descartadas]) }
  const compartir = async (a: PriceAlert) => {
    const r = await compartirTarjeta(contenidoAlerta(a.product_name, TIPO_ALERTA[a.alert_type], a.store_name ?? '', a.alert_type === 'oferta_real'))
    setAviso(AVISO_COMPARTIR[r])
  }
  const visibles = filtrarMuro(items, filtro)
  return (
    <section className="space-y-3" aria-labelledby="muro-radar">
      <h3 id="muro-radar" className="titular text-lg">{moderar ? 'Muro y reportes para moderar' : 'Muro del Radar'}</h3>
      {estadoCarga === 'cargando' && <p role="status">Cargando los avisos…</p>}
      {estadoCarga === 'error' && (
        <div className="space-y-2">
          <p role="alert">No se pudo cargar el radar.</p>
          <button type="button" onClick={onReintentar} className="min-h-11 font-semibold underline">Reintentar avisos</button>
        </div>
      )}
      <div role="group" aria-label="Filtrar el muro" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTROS_MURO.map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${filtro === f ? 'border-tinta bg-tinta text-white' : 'border-borde-control bg-white text-tinta'}`}>
            {NOMBRE[f]}
          </button>
        ))}
      </div>
      {visibles.length === 0 && estadoCarga === 'lista' && (
        <div className="panel-rinde flex items-start gap-3">
          <SearchX aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-gris" />
          <div>
            {filtro === 'todas' ? <>
              <p className="font-semibold">Todavía no hay avisos.</p>
              <p className="text-sm text-gris">Si ves una oferta real o un precio que no cuadra, cuéntalo en «Compartir un reporte».</p>
            </> : <>
              <p className="font-semibold">No hay avisos con este filtro.</p>
              <p className="text-sm text-gris">Elige «Todas» para ver el resto de avisos.</p>
            </>}
          </div>
        </div>
      )}
      <div className="divide-y divide-borde">
        {visibles.map((i) => i.tipo === 'boletin'
          ? <TarjetaBoletin key={i.nota.id} nota={i.nota} origen={boletin?.origen ?? 'local'} />
          : <TarjetaAlerta key={i.alerta.id} alerta={i.alerta} nueva={esAlertaNueva(i.alerta, vistoAntes)} moderar={moderar} ocupado={ocupado} onVerificar={onVerificar}
              confirmaciones={confirmaciones.get(i.alerta.id) ?? 1} onDescartar={descartar} onCompartir={(a) => void compartir(a)} />)}
      </div>
      {rotativo.hayMas && (filtro === 'todas' || filtro === 'boletin_ia') && (
        <button type="button" onClick={rotativo.verOtras}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)] focus-visible:outline-2">
          <RefreshCw aria-hidden="true" size={16} /> Ver otras noticias
        </button>
      )}
      <p role="status" aria-live="polite" className="text-sm font-medium text-rinde">{aviso}</p>
      {deshacer && <BarraDeshacer mensaje="Ocultaste un reporte." onDeshacer={() => { fijar(deshacer); setDeshacer(null) }} onCerrar={() => setDeshacer(null)} />}
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-aviso-fondo p-3 font-semibold text-aviso">
          <WifiOff aria-hidden="true" size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
    </section>
  )
}
