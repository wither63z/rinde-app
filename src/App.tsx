import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BarraDeshacer } from './components/BarraDeshacer'
import { useQuitar } from './features/radar/useQuitar'
import { LimitePestana } from './components/LimitePestana'
import { IndicadorSincronizacion } from './features/offline/IndicadorSincronizacion'
import { useColaSincronizacion } from './features/offline/useColaSincronizacion'
import { useOnline } from './features/offline/useOnline'
import { registrarServiceWorker } from './services/serviceWorker'
import { alPedirRindi } from './services/abrirRindi'
import { CLAVE_ONBOARDING } from './services/onboardingLocal'
import { BienvenidaInicial } from './features/tour/BienvenidaInicial'
import { SkeletonPantalla } from './features/shell/SkeletonPantallas'
import { useEntornoExpo } from './expo/entorno'
import { supabase } from './services/supabaseClient'
import { AvisoGirar } from './features/shell/AvisoGirar'
import { BarraInferior, type Destino } from './features/shell/BarraInferior'
import { CasosOffline, type PlantillaManual } from './features/shell/CasosOffline'
import { moduloActivo } from './features/shell/featureRegistry'
import { EstadoApp } from './features/shell/EstadoApp'
import { useAplicarPreferencias } from './features/shell/useAplicarPreferencias'
import { useVibracionToques } from './features/shell/useVibracionToques'
import { useNoLeidosRadar } from './features/shell/useNoLeidosRadar'
import { isGeminiConfigured } from './services/geminiRinde'
import { ScannerScreen } from './features/scanner/ScannerScreen'

import { useAccount } from './pages/useAccount'
import { usePreferencias } from './pages/usePreferencias'
import { RindiFlotante } from './features/shell/RindiFlotante'
import { RecorridoGuiado } from './features/tour/RecorridoGuiado'
import type { Category, ProductInput } from './schemas/rinde.schemas'

// Pestañas bajo demanda (skeleton mientras llegan) y precargadas al iniciar para que funcionen sin red.
const cargarCuenta = () => import('./pages/AccountPage')
const cargarManual = () => import('./pages/ManualComparisonPage')
const cargarRadar = () => import('./pages/SavingsRadar')
const cargarRindi = () => import('./pages/RindiPage')
const AccountPage = lazy(() => cargarCuenta().then((m) => ({ default: m.AccountPage })))
const ManualComparisonPage = lazy(() => cargarManual().then((m) => ({ default: m.ManualComparisonPage })))
const RindiPage = lazy(() => cargarRindi().then((m) => ({ default: m.RindiPage })))
const SavingsRadar = lazy(() => cargarRadar().then((m) => ({ default: m.SavingsRadar })))

type Tab = Destino

const NOMBRES: Record<Tab, string> = { escaner: 'el Escáner', manual: 'el Manual', radar: 'el Radar', rindi: 'Rindi', cuenta: 'tu Cuenta' }

export default function App() {
  const [tab, setTab] = useState<Tab>('escaner')
  // Cada sección abre desde arriba: volver de Cuenta no deja el Escáner a media página.
  useEffect(() => { window.scrollTo(0, 0) }, [tab])
  const [preguntaRindi, setPreguntaRindi] = useState('')
  useEffect(() => alPedirRindi((p) => { setPreguntaRindi(p); setTab('rindi') }), [])
  const [draft, setDraft] = useState<{ products: readonly Partial<ProductInput>[]; category?: Category; plantilla?: PlantillaManual }>({ products: [] })
  useAplicarPreferencias()
  useVibracionToques()
  const onlineWeb = useOnline()
  const entorno = useEntornoExpo()
  const online = entorno?.online ?? onlineWeb
  useEffect(() => {
    void Promise.all([cargarManual(), cargarRadar(), cargarRindi(), cargarCuenta()])
  }, [])
  const { user, isInspector } = useAccount(supabase)
  const insigniaRadar = useNoLeidosRadar(tab === 'radar')
  const { prefs } = usePreferencias()
  const [bienvenida, repetir] = useState(0)
  function mostrarBienvenida() {
    try { localStorage.removeItem(CLAVE_ONBOARDING) } catch { /* La guía se puede abrir sin almacenamiento. */ }
    repetir(n => n + 1)
  }
  const [recorrido, setRecorrido] = useState<number | null>(null)
  const salirRecorrido = useCallback(() => setRecorrido(null), [])

  function openManual(products: readonly Partial<ProductInput>[], category?: Category) {
    setDraft({ products, category })
    setTab('manual')
  }

  const rindiFlota = !prefs.rindiEnBarra && tab !== 'rindi'
  const historial = useQuitar()
  const cola = useColaSincronizacion(online)
  // Solo la web publicada: la app Android ya lleva sus archivos dentro.
  useEffect(() => { if (!entorno) registrarServiceWorker() }, [entorno])

  return (
    <div className={`marco-rinde mx-auto flex min-h-screen w-full min-w-0 max-w-md flex-col gap-5 px-4 pt-4 lg:max-w-6xl lg:pl-64 lg:pr-8 lg:pt-6 ${rindiFlota ? 'pb-[calc(11rem+env(safe-area-inset-bottom,0px))] lg:pb-24' : 'pb-[calc(7rem+env(safe-area-inset-bottom,0px))] lg:pb-10'}`}>
      <AvisoGirar />
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2">
          {entorno ? <span aria-hidden="true" className="icono-rinde-nativo size-9 rounded-lg" /> :
            <img src="/icons/icono-192.png" alt="" width="36" height="36" className="size-9 rounded-lg" />}
          <span className="titular text-2xl">Rinde</span>
        </h1>
        <div className="flex flex-col items-end gap-1">
          <EstadoApp online={online} iaLista={isGeminiConfigured()} />
          <IndicadorSincronizacion pendientes={cola.pendientes} reciente={cola.reciente} />
        </div>
      </header>

      <main className="flex-1">
        <LimitePestana key={tab} nombre={NOMBRES[tab]}>
        <Suspense fallback={<SkeletonPantalla pantalla={tab} />}>
        {tab === 'escaner' && (
          <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 lg:space-y-0">
            <ScannerScreen onAjusteManual={openManual} onSignIn={() => setTab('cuenta')} onAbrirRadar={() => setTab('radar')} />
            {moduloActivo('casos_sin_internet') && <CasosOffline onAbrir={plantilla => { setDraft({ products: [], plantilla }); setTab('manual') }} />}
          </div>
        )}
        {tab === 'manual' && (
          <div className="space-y-4">
            <button type="button" onClick={() => setTab('escaner')} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Volver al Escáner</button>
            <ManualComparisonPage initialProducts={draft.products} initialCategory={draft.category} initialTemplate={draft.plantilla} />
          </div>
        )}
        {tab === 'radar' && <SavingsRadar historial={historial} key={user?.id ?? 'guest'} isInspector={isInspector}
          onComparar={s => openManual([s.product_a, s.product_b], s.category ?? 'otro')} onOpenScanner={() => setTab('escaner')} onIngresar={() => setTab('cuenta')} />}
        {tab === 'rindi' && <RindiPage onIr={setTab} onRecorrido={() => setRecorrido(0)} preguntaInicial={preguntaRindi} />}
        {tab === 'cuenta' && <AccountPage repetir={mostrarBienvenida} conectado={supabase !== null} online={online} iaLista={isGeminiConfigured()} onAbrirRindi={() => setTab('rindi')} />}
        </Suspense>
        </LimitePestana>
      </main>
      {rindiFlota && <RindiFlotante onAbrir={() => setTab('rindi')} />}
      {recorrido === null && <BienvenidaInicial key={bienvenida} />}
      {recorrido !== null && <RecorridoGuiado paso={recorrido} onPaso={setRecorrido} onSalir={salirRecorrido} onIr={setTab} />}
      {historial.barra.mensaje && (
        <div className="fixed inset-x-4 bottom-[calc(10.75rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-sm lg:bottom-6">
          <BarraDeshacer {...historial.barra} />
        </div>
      )}
      <BarraInferior actual={tab} onIr={setTab} insignias={{ radar: insigniaRadar }} conRindi={prefs.rindiEnBarra} />
    </div>
  )
}
