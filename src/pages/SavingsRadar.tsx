import { LimiteBloque } from '../components/LimiteBloque'
import type { useQuitar } from '../features/radar/useQuitar'
import { useEffect, useState } from 'react'
import { HistorialComparaciones } from '../components/radar/HistorialComparaciones'
import { PriceAlertForm } from '../components/PriceAlertForm'
import { leerVisitaRadar } from '../services/visitaRadar'
import { MuroRadar } from '../components/radar/MuroRadar'
import { MisReportes } from '../components/radar/MisReportes'
import { CLAVE_MIS_REPORTES, conEstadoActual, guardarMiReporte, leerMisReportes } from '../components/radar/misReportesLocal'
import { leerPreferencias } from '../services/preferenciasLocal'
import { BuscadorRadar, type FiltroLugar } from '../components/radar/BuscadorRadar'
import { coincideLugar } from '../lib/frescuraPrecio'
import { moduloActivo } from '../services/featureRegistry'
import { RadarSummary } from '../components/RadarSummary'
import { resumenRadar } from '../lib/radar'
import type { PriceAlertInput } from '../schemas/rinde.schemas'
import { useBoletinVivo } from '../components/radar/useBoletinVivo'
import { obtenerRepositorio } from '../services/repositorio'
import { useSesion } from '../contextos/sesion'
import { InvitacionSesion } from '../features/sesion/InvitacionSesion'
import type { PriceAlert, Scan } from '../types/repositorio'

export function SavingsRadar({ historial, isInspector = false, onOpenScanner, onComparar, onIngresar, enfocarHistorial = false }: {
  historial: ReturnType<typeof useQuitar>
  enfocarHistorial?: boolean
  onComparar: (registro: Scan) => void
  isInspector?: boolean; onOpenScanner: () => void; onIngresar?: () => void
}) {
  const sesion = useSesion()
  const [demoInspector, setDemoInspector] = useState(false)
  const [filtro, setFiltro] = useState<FiltroLugar>(() => ({ producto: '', ciudad: leerPreferencias().ciudad, local: null }))
  const [registros, setScans] = useState<Scan[] | null>(null)
  const scans = registros?.filter(s => historial.visible(s.id)) ?? null
  const [alerts, setAlerts] = useState<PriceAlert[] | null>(null)
  const [errorHistorial, setErrorHistorial] = useState(false)
  const [errorRadar, setErrorRadar] = useState(false)
  const [reintentoHistorial, setReintentoHistorial] = useState(0)
  const [reintentoRadar, setReintentoRadar] = useState(0)
  const [status, setStatus] = useState('')
  const [enviados, setEnviados] = useState(leerMisReportes)
  const [busy, setBusy] = useState<string | null>(null)
  const [moderationError, setModerationError] = useState('')
  const boletin = useBoletinVivo()
  const [vistoAntes] = useState(leerVisitaRadar)
  const repo = obtenerRepositorio()
  const remoto = repo.nombre === 'supabase'
  const propios = remoto
    ? alerts?.filter(a => sesion.usuario && 'reporter_id' in a && a.reporter_id === sesion.usuario.id) ?? []
    : conEstadoActual(enviados, alerts)
  const canModerate = isInspector || (repo.nombre === 'mock' && demoInspector)

  // El historial no espera al muro ni se vuelve a pedir al cambiar la moderación.
  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => repo.listarEscaneos()).then(
      (history) => { if (active) { setScans(history); setErrorHistorial(false) } },
      () => { if (active) setErrorHistorial(true) },
    )
    return () => { active = false }
  }, [repo, reintentoHistorial])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => repo.listarAlertas(canModerate || remoto ? undefined : { status: 'verificado' })).then(
      (radar) => { if (active) { setAlerts(radar); setErrorRadar(false) } },
      () => { if (active) setErrorRadar(true) },
    )
    return () => { active = false }
  }, [repo, canModerate, remoto, reintentoRadar])

  function reintentarHistorial() {
    setErrorHistorial(false)
    setReintentoHistorial(n => n + 1)
  }

  function reintentarRadar() {
    setErrorRadar(false)
    setReintentoRadar(n => n + 1)
  }

  async function report(data: PriceAlertInput) {
    setStatus('')
    try {
      const alert = await repo.reportarAlerta(data)
      if (canModerate || remoto) setAlerts((current) => [alert, ...(current ?? [])])
      if (!remoto) setEnviados(guardarMiReporte(alert))
      setStatus('Reporte recibido. Aparecerá en Radar si el equipo lo confirma.')
    } catch {
      throw new Error('No se pudo enviar el reporte. Comprueba que tu sesión esté activa.')
    }
  }

  async function retirar(id: string) {
    setStatus('')
    await repo.eliminarAlertaPropia(id)
    setAlerts(lista => lista?.filter(a => a.id !== id) ?? null)
    setStatus('Retiraste el reporte.')
    if (remoto) return
    setEnviados(lista => lista.filter(r => r.id !== id))
    try {
      localStorage.setItem(CLAVE_MIS_REPORTES, JSON.stringify(leerMisReportes().filter(r => r.id !== id)))
    } catch { setStatus('Reporte retirado. No se pudo actualizar la copia del teléfono.') }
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

  const summary = resumenRadar(alerts ?? [], scans ?? [])
  const visibleAlerts = alerts?.filter((alert) =>
    (canModerate || alert.status === 'verificado') &&
    coincideLugar(`${alert.product_name} ${alert.store_name ?? ''} ${alert.description}`, filtro))
  const boletinVisible = boletin && { ...boletin, notas: boletin.notas.filter((n) => coincideLugar(`${n.titulo} ${n.resumen}`, { producto: filtro.producto })) }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="titular text-2xl">Radar</h2>
        <p className="text-sm text-gris">Revisa ofertas y alertas de otros compradores, o comparte lo que viste en la tienda.</p>
      </div>
      <LimiteBloque nombre="el buscador"><BuscadorRadar valor={filtro} onCambio={setFiltro} /></LimiteBloque>
      {repo.nombre === 'mock' && (
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={demoInspector} onChange={(event) => setDemoInspector(event.target.checked)} />
          Simular vista de inspector
        </label>
      )}
      {moduloActivo('radar_resumen') && <LimiteBloque nombre="el resumen de la semana"><RadarSummary summary={summary} scans={scans} consulta={filtro.producto} hasAlerts={alerts !== null} hasScans={scans !== null} /></LimiteBloque>}
      {historial.error && <p role="alert">{historial.error}</p>}
      {moduloActivo('radar_historial') && (
        <LimiteBloque nombre="el historial"><HistorialComparaciones quitar={historial.quitar} historial={scans} errorCarga={errorHistorial} onReintentar={reintentarHistorial} enfocar={enfocarHistorial} consulta={filtro.producto} onEscanear={onOpenScanner} onComparar={onComparar} /></LimiteBloque>
      )}
      {moduloActivo('radar_alertas') && <LimiteBloque nombre="las alertas"><MuroRadar alertas={visibleAlerts ?? []} estadoCarga={errorRadar ? 'error' : alerts === null ? 'cargando' : 'lista'} onReintentar={reintentarRadar} boletin={boletinVisible} vistoAntes={vistoAntes} moderar={canModerate}
        ocupado={busy} onVerificar={(id) => void verify(id)} error={moderationError} /></LimiteBloque>}
      {moduloActivo('radar_reportar') && (sesion.clerk && !sesion.usuario
        ? <InvitacionSesion motivo="radar" onIngresar={onIngresar} /> : <LimiteBloque nombre="el formulario de reporte"><PriceAlertForm onReport={report} existentes={visibleAlerts ?? []} /></LimiteBloque>)}
      <LimiteBloque nombre="tus reportes"><MisReportes retirar={retirar} reportes={propios} /></LimiteBloque>
      <p role="status">{status}</p>
    </div>
  )
}
