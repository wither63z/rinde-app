import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BarraDeshacer } from './components/BarraDeshacer'
import { useQuitar } from './features/radar/useQuitar'
import { LimiteBloque } from './components/LimiteBloque'
import { LimitePestana } from './components/LimitePestana'
import { useColaSincronizacion } from './features/offline/useColaSincronizacion'
import { useOnline } from './features/offline/useOnline'
import { registrarServiceWorker } from './services/serviceWorker'
import { alPedirRindi } from './services/abrirRindi'
import { CLAVE_ONBOARDING } from './services/onboardingLocal'
import { BienvenidaInicial } from './features/tour/BienvenidaInicial'
import { SkeletonPantalla } from './features/shell/SkeletonPantallas'
import { useEntornoExpo } from './contextos/entornoExpo'
import { supabase } from './services/supabaseClient'
import { AvisoGirar } from './features/shell/AvisoGirar'
import { BarraInferior } from './features/shell/BarraInferior'
import { CasosOffline } from './features/shell/CasosOffline'
import { moduloActivo } from './services/featureRegistry'
import { useAplicarPreferencias } from './features/shell/useAplicarPreferencias'
import { useVibracionToques } from './features/shell/useVibracionToques'
import { useNoLeidosRadar } from './features/shell/useNoLeidosRadar'
import { isGeminiConfigured } from './services/geminiRinde'
import { ScannerScreen } from './features/scanner/ScannerScreen'
import { Encabezado } from './pages/Encabezado'
import { AccountPage, ManualComparisonPage, precargarPestanas, RindiPage, SavingsRadar } from './pages/pestanas'
import { useAccount } from './pages/useAccount'
import { usePreferencias } from './pages/usePreferencias'
import { RindiFlotante } from './features/shell/RindiFlotante'
import { RecorridoGuiado } from './features/tour/RecorridoGuiado'
import type { Destino, PlantillaManual } from './types/navegacion'
import type { Category, ProductInput } from './schemas/rinde.schemas'

type Tab = Destino

const NOMBRES: Record<Tab, string> = { escaner: 'el Escáner', manual: 'el Manual', radar: 'el Radar', rindi: 'Rindi', cuenta: 'tu Cuenta' }

/** Último recurso: si falla algo fuera de las pestañas, queda un aviso y nunca una pantalla en blanco. */
export default function App() {
  return <LimitePestana nombre="Rinde"><Contenido /></LimitePestana>
}

/** Une las piezas: qué pestaña se ve y qué recibe cada una. La lógica vive en features/ y services/. */
function Contenido() {
  const [{ tab, enfocarHistorial }, setDestino] = useState<{ tab: Tab; enfocarHistorial: boolean }>({ tab: 'escaner', enfocarHistorial: false })
  const activa = useRef<Tab>('escaner')
  const setTab = useCallback((nueva: Tab) => {
    if (activa.current !== nueva) window.history.pushState(window.history.state, '', `#${nueva}`)
    activa.current = nueva
    setDestino({ tab: nueva, enfocarHistorial: false })
  }, [])
  useEffect(() => {
    const restaurar = () => {
      const hash = window.location.hash.slice(1)
      if (hash.startsWith('/')) return // Paso del inicio de sesión de Clerk, no una sección.
      const tab = Object.hasOwn(NOMBRES, hash) ? hash as Tab : 'escaner'
      activa.current = tab
      setDestino({ tab, enfocarHistorial: false })
    }
    restaurar()
    window.addEventListener('popstate', restaurar)
    return () => window.removeEventListener('popstate', restaurar)
  }, [])
  // Cada sección abre desde arriba: volver de Cuenta no deja el Escáner a media página.
  useEffect(() => { window.scrollTo(0, 0) }, [tab])
  function abrirHistorial() {
    setTab('radar')
    setDestino({ tab: 'radar', enfocarHistorial: true })
  }
  const verHistorial = moduloActivo('radar_historial') ? abrirHistorial : undefined
  const [preguntaRindi, setPreguntaRindi] = useState('')
  useEffect(() => alPedirRindi((p) => { setPreguntaRindi(p); setTab('rindi') }), [setTab])
  const [draft, setDraft] = useState<{ products: readonly Partial<ProductInput>[]; category?: Category; plantilla?: PlantillaManual }>({ products: [] })
  useAplicarPreferencias()
  useVibracionToques()
  const onlineWeb = useOnline()
  const entorno = useEntornoExpo()
  const online = entorno?.online ?? onlineWeb
  useEffect(precargarPestanas, [])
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
      <LimiteBloque silencioso nombre="el aviso de giro"><AvisoGirar /></LimiteBloque>
      <Encabezado nativo={entorno !== null} online={online} cola={cola} />

      <main className="flex-1">
        <LimitePestana key={tab} nombre={NOMBRES[tab]}>
        <Suspense fallback={<SkeletonPantalla pantalla={tab} />}>
        <div className="entrada-pestana">
        {tab === 'escaner' && (
          <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 lg:space-y-0">
            <ScannerScreen onAjusteManual={openManual} onSignIn={() => setTab('cuenta')} onAbrirRadar={() => setTab('radar')} />
            {moduloActivo('casos_sin_internet') && <LimiteBloque nombre="los atajos sin internet"><CasosOffline onAbrir={plantilla => { setDraft({ products: [], plantilla }); setTab('manual') }} /></LimiteBloque>}
          </div>
        )}
        {tab === 'manual' && (
          <div className="space-y-4">
            <button type="button" onClick={() => setTab('escaner')} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Volver al Escáner</button>
            <ManualComparisonPage initialProducts={draft.products} initialCategory={draft.category} initialTemplate={draft.plantilla} onAbrirHistorial={verHistorial} />
          </div>
        )}
        {tab === 'radar' && <SavingsRadar historial={historial} key={user?.id ?? 'guest'} isInspector={isInspector} enfocarHistorial={enfocarHistorial}
          onComparar={s => openManual([s.product_a, s.product_b], s.category ?? 'otro')} onOpenScanner={() => setTab('escaner')} onIngresar={() => setTab('cuenta')} />}
        {tab === 'rindi' && <RindiPage onIr={setTab} onRecorrido={() => setRecorrido(0)} preguntaInicial={preguntaRindi} />}
        {tab === 'cuenta' && <AccountPage repetir={mostrarBienvenida} conectado={supabase !== null} online={online} iaLista={isGeminiConfigured()} onAbrirRindi={() => setTab('rindi')} onAbrirHistorial={verHistorial} />}
        </div>
        </Suspense>
        </LimitePestana>
      </main>
      {rindiFlota && <LimiteBloque silencioso nombre="el botón de Rindi"><RindiFlotante onAbrir={() => setTab('rindi')} enPagina={tab === 'manual'} /></LimiteBloque>}
      {recorrido === null && <LimiteBloque silencioso key={bienvenida} nombre="la bienvenida"><BienvenidaInicial /></LimiteBloque>}
      {recorrido !== null && <LimiteBloque silencioso nombre="el recorrido"><RecorridoGuiado paso={recorrido} onPaso={setRecorrido} onSalir={salirRecorrido} onIr={setTab} /></LimiteBloque>}
      {historial.barra.mensaje && (
        <div className="fixed inset-x-4 bottom-[calc(10.75rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-sm lg:bottom-6">
          <BarraDeshacer {...historial.barra} />
        </div>
      )}
      <LimiteBloque nombre="la barra de secciones">
        <BarraInferior actual={tab} onIr={setTab} insignias={{ radar: insigniaRadar }} conRindi={prefs.rindiEnBarra} />
      </LimiteBloque>
    </div>
  )
}
