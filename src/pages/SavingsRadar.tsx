import { useEffect, useState } from 'react'
import { ComparisonCard } from '../components/ComparisonCard'
import { PriceAlertForm } from '../components/PriceAlertForm'
import { moduloActivo } from '../features/shell/featureRegistry'
import { SmartSavingsIllustration } from '../components/illustrations'
import { RadarSummary } from '../components/RadarSummary'
import { resumenRadar } from '../lib/radar'
import { calculateRealCost } from '../lib/calculateRealCost'
import { matchesSearch } from '../lib/normalizeText'
import type { PriceAlertInput } from '../schemas/rinde.schemas'
import { obtenerRepositorio } from '../services/repositorio'
import type { PriceAlert, Scan } from '../types/repositorio'

export function SavingsRadar({ isInspector = false, onOpenScanner }: {
  isInspector?: boolean; onOpenScanner: () => void
}) {
  const [demoInspector, setDemoInspector] = useState(false)
  const [query, setQuery] = useState('')
  const [scans, setScans] = useState<Scan[] | null>(null)
  const [alerts, setAlerts] = useState<PriceAlert[] | null>(null)
  const [loadErrors, setLoadErrors] = useState<string[]>([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [moderationError, setModerationError] = useState('')
  const repo = obtenerRepositorio()
  const canModerate = isInspector || (repo.nombre === 'mock' && demoInspector)

  useEffect(() => {
    let active = true

    void Promise.allSettled([
      repo.listarEscaneos(),
      repo.listarAlertas(canModerate ? undefined : { status: 'verificado' }),
    ]).then(([history, radar]) => {
      if (!active) return
      const errors: string[] = []
      if (history.status === 'fulfilled') setScans(history.value)
      else errors.push('No se pudo cargar el historial.')
      if (radar.status === 'fulfilled') setAlerts(radar.value)
      else {
        setAlerts(null)
        errors.push('No se pudo cargar el radar.')
      }
      setLoadErrors(errors)
    })
    return () => { active = false }
  }, [repo, canModerate])

  async function report(data: PriceAlertInput) {
    setStatus('')
    try {
      const alert = await repo.reportarAlerta(data)
      if (canModerate) setAlerts((current) => [alert, ...(current ?? [])])
      setStatus('Reporte enviado para revisión.')
    } catch {
      throw new Error('No se pudo enviar el reporte. Comprueba que tu sesión esté activa.')
    }
  }

  async function verify(id: string) {
    setBusy(id)
    setModerationError('')
    try {
      const verified = await repo.verificarAlerta(id)
      setAlerts((current) => current?.map((alert) => alert.id === id ? verified : alert) ?? null)
    } catch {
      setModerationError('No se pudo verificar el reporte.')
    } finally {
      setBusy(null)
    }
  }

  const loading = scans === null && alerts === null && !loadErrors.length
  const summary = resumenRadar(alerts ?? [], scans ?? [])
  const history = scans?.filter(({ product_a, product_b }) =>
    matchesSearch(`${product_a.product_name} ${product_b.product_name}`, query))
  const visibleAlerts = alerts?.filter((alert) =>
    (canModerate || alert.status === 'verificado') &&
    matchesSearch(`${alert.product_name} ${alert.store_name ?? ''}`, query))

  return (
    <div className="space-y-5">
      <h2 className="titular text-2xl">Radar de Ahorro</h2>
      {repo.nombre === 'mock' && (
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={demoInspector} onChange={(event) => setDemoInspector(event.target.checked)} />
          Simular vista de inspector
        </label>
      )}
      {moduloActivo('radar_resumen') && <RadarSummary summary={summary} hasAlerts={alerts !== null} hasScans={scans !== null} />}
      <label className="block text-sm font-medium">Buscar producto o tienda
        <input type="search" className="control-rinde"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {loadErrors.length > 0 && <p role="alert">{loadErrors.join(' ')}</p>}
      {loading && (
        <div role="status" className="panel-rinde space-y-3">
          <p className="text-sm text-gris">Cargando Radar e historial…</p>
          <div aria-hidden="true" className="h-5 w-2/3 animate-pulse rounded bg-niebla motion-reduce:animate-none" />
          <div aria-hidden="true" className="h-14 animate-pulse rounded-xl bg-niebla motion-reduce:animate-none" />
        </div>
      )}
      {moduloActivo('radar_historial') && <section className="space-y-2">
        <h3 className="titular text-lg">Historial de comparaciones</h3>
        {history?.length === 0 && (
          <div className="panel-rinde flex flex-col items-center gap-3 text-center">
            {!scans?.length && <SmartSavingsIllustration size={120} />}
            <p className="text-gris">{scans?.length ? 'No hay comparaciones que coincidan con la búsqueda.' : 'Tu historial todavía está vacío.'}</p>
            {!scans?.length && <button type="button" className="boton-rinde" onClick={onOpenScanner}>Compara tu primer producto</button>}
          </div>
        )}
        {history?.map((scan) => {
          const result = calculateRealCost(scan.product_a, scan.product_b)
          return result.ok ? <ComparisonCard key={scan.id} result={result} /> : null
        })}
      </section>}
      {moduloActivo('radar_alertas') && <section className="space-y-2">
        <h3 className="titular text-lg">{canModerate ? 'Reportes para moderar' : 'Alertas verificadas'}</h3>
        {visibleAlerts?.length === 0 && <p className="panel-rinde text-gris">No hay alertas para mostrar.</p>}
        {visibleAlerts?.map((alert) => (
          <article className="panel-rinde" key={alert.id}>
            <h4 className="font-semibold">{alert.product_name}</h4>
            <p className="text-sm">{alert.store_name ? `${alert.store_name} · ` : ''}{alert.alert_type === 'reduflacion' ? 'Trae menos que antes' : 'Oferta engañosa'}</p>
            <p>{alert.description}</p>
            {canModerate && alert.status === 'pendiente' && (
              <button type="button" className="mt-2 min-h-11 font-semibold underline" disabled={busy !== null} onClick={() => void verify(alert.id)}>
                {busy === alert.id ? 'Verificando…' : 'Verificar reporte'}
              </button>
            )}
          </article>
        ))}
        {moderationError && <p role="alert">{moderationError}</p>}
      </section>}
      {moduloActivo('radar_reportar') && <PriceAlertForm onReport={report} />}
      <p role="status">{status}</p>
    </div>
  )
}
