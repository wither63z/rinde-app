import { SkeletonHistorial } from '../features/shell/SkeletonSesion'
import { useEffect, useState } from 'react'
import { HistorialComparaciones } from '../components/radar/HistorialComparaciones'
import { PriceAlertForm } from '../components/PriceAlertForm'
import { leerVisitaRadar } from '../services/visitaRadar'
import { MuroRadar } from '../components/radar/MuroRadar'
import { MisReportes } from '../components/radar/MisReportes'
import { conEstadoActual, guardarMiReporte, leerMisReportes } from '../components/radar/misReportesLocal'
import { leerPreferencias } from '../services/preferenciasLocal'
import { BuscadorRadar, type FiltroLugar } from '../components/radar/BuscadorRadar'
import { coincideLugar } from '../lib/frescuraPrecio'
import { moduloActivo } from '../features/shell/featureRegistry'
import { RadarSummary } from '../components/RadarSummary'
import { resumenRadar } from '../lib/radar'
import type { PriceAlertInput } from '../schemas/rinde.schemas'
import { useBoletinVivo } from '../components/radar/useBoletinVivo'
import { obtenerRepositorio } from '../adapters/repositorioHistorial'
import { useSesion } from '../features/sesion/contexto'
import { InvitacionSesion } from '../features/sesion/InvitacionSesion'
import type { PriceAlert, Scan } from '../types/repositorio'

export function SavingsRadar({ isInspector = false, onOpenScanner, onComparar, onIngresar }: {
  onComparar: (registro: Scan) => void
  isInspector?: boolean; onOpenScanner: () => void; onIngresar?: () => void
}) {
  const sesion = useSesion()
  const [demoInspector, setDemoInspector] = useState(false)
  const [filtro, setFiltro] = useState<FiltroLugar>(() => ({ producto: '', ciudad: leerPreferencias().ciudad, local: null }))
  const [scans, setScans] = useState<Scan[] | null>(null)
  const [alerts, setAlerts] = useState<PriceAlert[] | null>(null)
  const [loadErrors, setLoadErrors] = useState<string[]>([])
  const [status, setStatus] = useState('')
  const [enviados, setEnviados] = useState(leerMisReportes)
  const [busy, setBusy] = useState<string | null>(null)
  const [moderationError, setModerationError] = useState('')
  const boletin = useBoletinVivo()
  // Visita anterior: el shell la actualiza al salir, así que al montar es la de antes de entrar.
  const [vistoAntes] = useState(leerVisitaRadar)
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

  async function borrar(id: string) {
    await repo.borrarEscaneo(id)
    setScans(actual => actual?.filter(scan => scan.id !== id) ?? null)
    setStatus('Comparación borrada del historial.')
  }

  async function report(data: PriceAlertInput) {
    setStatus('')
    try {
      const alert = await repo.reportarAlerta(data)
      if (canModerate) setAlerts((current) => [alert, ...(current ?? [])])
      setEnviados(guardarMiReporte(alert))
      setStatus('Recibido. Lo verás en el muro cuando un inspector lo confirme.')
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
  const visibleAlerts = alerts?.filter((alert) =>
    (canModerate || alert.status === 'verificado') &&
    coincideLugar(`${alert.product_name} ${alert.store_name ?? ''} ${alert.description}`, filtro))
  const boletinVisible = boletin && { ...boletin, notas: boletin.notas.filter((n) => coincideLugar(`${n.titulo} ${n.resumen}`, { producto: filtro.producto })) }

  return (
    <div className="space-y-6">
      <h2 className="titular text-2xl">Radar de Ahorro</h2>
      <BuscadorRadar valor={filtro} onCambio={setFiltro} />
      {repo.nombre === 'mock' && (
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={demoInspector} onChange={(event) => setDemoInspector(event.target.checked)} />
          Simular vista de inspector
        </label>
      )}
      {moduloActivo('radar_resumen') && <RadarSummary summary={summary} hasAlerts={alerts !== null} hasScans={scans !== null} />}
      {loadErrors.length > 0 && <p role="alert">{loadErrors.join(' ')}</p>}
      {loading && <SkeletonHistorial />}
      {moduloActivo('radar_historial') && scans && (
        <HistorialComparaciones historial={scans} consulta={filtro.producto} onEscanear={onOpenScanner} onComparar={onComparar} onBorrar={borrar} />
      )}
      {moduloActivo('radar_alertas') && <MuroRadar alertas={visibleAlerts ?? []} boletin={boletinVisible} vistoAntes={vistoAntes} moderar={canModerate}
        ocupado={busy} onVerificar={(id) => void verify(id)} error={moderationError} />}
      {moduloActivo('radar_reportar') && (sesion.clerk && !sesion.usuario
        ? <InvitacionSesion motivo="radar" onIngresar={onIngresar} /> : <PriceAlertForm onReport={report} existentes={visibleAlerts ?? []} />)}
      <MisReportes reportes={conEstadoActual(enviados, alerts)} />
      <p role="status">{status}</p>
    </div>
  )
}
