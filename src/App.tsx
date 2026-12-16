import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { SkeletonPantalla } from './features/shell/SkeletonPantallas'
import { useEntornoExpo } from './expo/entorno'
import { supabase } from './services/supabaseClient'
import { BarraInferior, type Destino } from './features/shell/BarraInferior'
import { CasosOffline } from './features/shell/CasosOffline'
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
import { useSesion } from './features/sesion/contexto'
import { PantallaIngreso } from './features/sesion/PantallaIngreso'
import type { ProductInput } from './schemas/rinde.schemas'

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

function useOnline() {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export default function App() {
  const [tab, setTab] = useState<Tab>('escaner')
  // Cada sección abre desde arriba: volver de Cuenta no deja el Escáner a media página.
  useEffect(() => { window.scrollTo(0, 0) }, [tab])
  const [draft, setDraft] = useState<readonly Partial<ProductInput>[]>([])
  useAplicarPreferencias()
  useVibracionToques()
  const onlineWeb = useOnline()
  const entorno = useEntornoExpo()
  const online = entorno?.online ?? onlineWeb
  useEffect(() => {
    void Promise.all([cargarManual(), cargarRadar(), cargarRindi(), cargarCuenta()])
  }, [])
  const { user, isInspector } = useAccount(supabase)
  const sesion = useSesion()
  const insigniaRadar = useNoLeidosRadar(tab === 'radar')
  const { prefs } = usePreferencias()
  const [recorrido, setRecorrido] = useState<number | null>(null)
  const salirRecorrido = useCallback(() => setRecorrido(null), [])

  function openManual(products: readonly Partial<ProductInput>[]) {
    setDraft(products)
    setTab('manual')
  }

  // Con Clerk configurado la app pide iniciar sesión; sin red deja entrar (casos sin internet).
  if (sesion.clerk && online && !sesion.usuario && !sesion.ingresoNativo) return <PantallaIngreso cargando={sesion.cargando} />

  return (
    <div className="mx-auto flex min-h-screen w-full min-w-0 max-w-md flex-col gap-5 px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] lg:max-w-6xl lg:pb-10 lg:pl-64 lg:pr-8 lg:pt-6">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2">
          {entorno ? <span aria-hidden="true" className="icono-rinde-nativo size-9 rounded-lg" /> :
            <img src="/icons/icono-192.png" alt="" width="36" height="36" className="size-9 rounded-lg" />}
          <span className="titular text-2xl">Rinde</span>
        </h1>
        <EstadoApp online={online} iaLista={isGeminiConfigured()} />
      </header>

      <main className="flex-1">
        <Suspense fallback={<SkeletonPantalla pantalla={tab} />}>
        {tab === 'escaner' && (
          <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 lg:space-y-0">
            <ScannerScreen onAjusteManual={openManual} onSignIn={() => setTab('cuenta')} onAbrirRadar={() => setTab('radar')} />
            {moduloActivo('casos_sin_internet') && <CasosOffline onProbar={openManual} />}
          </div>
        )}
        {tab === 'manual' && (
          <div className="space-y-4">
            <button type="button" onClick={() => setTab('escaner')} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Volver al Escáner</button>
            <ManualComparisonPage initialProducts={draft} />
          </div>
        )}
        {tab === 'radar' && <SavingsRadar key={user?.id ?? 'guest'} isInspector={isInspector} onOpenScanner={() => setTab('escaner')} />}
        {tab === 'rindi' && <RindiPage onIr={setTab} onRecorrido={() => setRecorrido(0)} />}
        {tab === 'cuenta' && <AccountPage conectado={supabase !== null} online={online} iaLista={isGeminiConfigured()} onAbrirRindi={() => setTab('rindi')} />}
        </Suspense>
      </main>
      {!prefs.rindiEnBarra && tab !== 'rindi' && <RindiFlotante onAbrir={() => setTab('rindi')} />}
      {recorrido !== null && <RecorridoGuiado paso={recorrido} onPaso={setRecorrido} onSalir={salirRecorrido} onIr={setTab} />}
      <BarraInferior actual={tab} onIr={setTab} insignias={{ radar: insigniaRadar }} conRindi={prefs.rindiEnBarra} />
    </div>
  )
}
