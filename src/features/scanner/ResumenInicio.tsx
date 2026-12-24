import { LimiteBloque } from '../../components/LimiteBloque'
import Activity from 'lucide-react/icons/activity'
import { TIPO_ALERTA } from '../../lib/etiquetas'
import ChevronRight from 'lucide-react/icons/chevron-right'
import PiggyBank from 'lucide-react/icons/piggy-bank'
import { dinero } from '../../lib/formato'
import { frescura } from '../../lib/frescuraPrecio'
import { pulsoPercha, resumenAhorro } from '../../lib/resumenInicio'
import type { ReactNode } from 'react'
import { modulosActivos, type IdModulo } from '../../services/featureRegistry'
import { BloqueLista } from './BloqueLista'
import type { DatosInicio } from './useDatosInicio'

const tarjeta = 'min-w-0 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)]'

type PropsBloque = { datos: DatosInicio; onAbrirRadar?: () => void }

/** «Ahorro estimado»: lo ahorrado en los duelos guardados. */
function TuAhorroReal({ datos }: PropsBloque) {
  const ahorro = resumenAhorro(datos.scans)
  return (
      <section aria-labelledby="tu-ahorro" className={tarjeta}>
        <h3 id="tu-ahorro" className="flex items-center gap-2 titular text-lg">
          <PiggyBank aria-hidden="true" size={20} className="text-rinde" /> Ahorro estimado
        </h3>
        {datos.cargaScans === 'cargando' && ahorro.duelos === 0 ? (
          <p className="mt-2 text-sm text-gris">Cargando tus comparaciones…</p>
        ) : datos.cargaScans === 'error' ? (
          <p role="status" className="mt-2 text-sm text-gris">No se pudo consultar tu ahorro.</p>
        ) : ahorro.duelos === 0 ? (
          <p className="mt-2 text-sm text-gris">Guarda una comparación para ver cuánto podrías ahorrar.</p>
        ) : (
          <>
            <p className="mt-2 precio text-3xl text-rinde">{dinero(ahorro.ahorroAcumulado)}</p>
            <p className="text-sm text-gris">
              de ahorro posible en <span className="precio text-tinta">{ahorro.duelos}</span> {ahorro.duelos === 1 ? 'comparación guardada' : 'comparaciones guardadas'}
              {' · '}<span className="precio text-tinta">{Math.round(ahorro.ahorroPromedio)} %</span> promedio
            </p>
          </>
        )}
      </section>
  )
}

/** «Alertas de otros compradores»: reportes verificados; los ejemplos solo aparecen en el modo de prueba. */
function PulsoPercha({ datos, onAbrirRadar }: PropsBloque) {
  const pulso = pulsoPercha(datos.alertasPulso)
  return (
      <section aria-labelledby="pulso-percha" className={tarjeta}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="pulso-percha" className="flex items-center gap-2 titular text-lg">
            <Activity aria-hidden="true" size={20} className="text-oferta" /> Alertas de otros compradores
          </h3>
          {datos.origenPulso !== 'real' && pulso.length > 0 && (
            <span className="rounded-md bg-niebla px-2 py-0.5 text-xs font-semibold text-gris">
              {datos.origenPulso === 'ejemplos' ? 'Ejemplos ficticios' : 'Datos de prueba'}
            </span>
          )}
        </div>
        {datos.cargaAlertas === 'cargando' && pulso.length === 0 ? (
          <p className="mt-2 text-sm text-gris">Cargando alertas…</p>
        ) : datos.cargaAlertas === 'error' ? (
          <p role="status" className="mt-2 text-sm text-gris">No se pudieron consultar las alertas.</p>
        ) : pulso.length === 0 ? (
          <p className="mt-2 text-sm text-gris">Todavía no hay alertas confirmadas.</p>
        ) : (
          <ul className="mt-2 divide-y divide-borde">
            {pulso.map((a) => {
              const fecha = frescura(a.created_at)
              return (
                <li key={a.id}>
                  <button type="button" onClick={onAbrirRadar} className="flex min-h-11 w-full items-center justify-between gap-2 py-1.5 text-left">
                  <span className="min-w-0">
                    <span className="block break-words font-semibold">{a.product_name}</span>
                    <span className={`text-xs font-semibold ${a.alert_type === 'oferta_real' ? 'text-rinde' : a.alert_type === 'reduflacion' ? 'text-aviso' : 'text-oferta'}`}>{TIPO_ALERTA[a.alert_type]}</span>
                    <span className="block break-words text-xs text-gris">
                      {a.store_name ?? 'Local no indicado'} · {fecha.texto}
                    </span>
                    {fecha.vencido && <span className="block text-xs font-semibold text-aviso">Revisa el precio en la tienda.</span>}
                  </span>
                  <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-gris" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {onAbrirRadar && (
          <button type="button" onClick={onAbrirRadar} className="mt-2 min-h-11 text-sm font-semibold text-tinta underline underline-offset-4">
            Ver todo en Radar
          </button>
        )}
      </section>
  )
}

/** Bloques secundarios del escáner que pinta el registro (los demás se pintan en su sitio). */
const BLOQUES: Partial<Record<IdModulo, (p: PropsBloque) => ReactNode>> = {
  tu_ahorro_real: TuAhorroReal,
  pulso_percha: PulsoPercha,
  lista_presupuesto: BloqueLista,
}

/** Pinta en orden los bloques encendidos en featureRegistry.ts, sin cadenas de if/else. */
export function ResumenInicio(props: PropsBloque) {
  const activos = modulosActivos('escaner').flatMap((m) => {
    const Bloque = BLOQUES[m.id]
    return Bloque ? [{ id: m.id, titulo: m.titulo, Bloque }] : []
  })
  if (activos.length === 0) return null
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-busy={props.datos.cargando || undefined}>
      {activos.map(({ id, titulo, Bloque }) => <LimiteBloque key={id} nombre={`«${titulo}»`}><Bloque {...props} /></LimiteBloque>)}
    </div>
  )
}
