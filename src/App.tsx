import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import { BarraInferior, type Destino } from './features/shell/BarraInferior'
import { CasosOffline } from './features/shell/CasosOffline'
import { EstadoApp } from './features/shell/EstadoApp'
import { isGeminiConfigured } from './services/geminiRinde'
import { ScannerScreen } from './features/scanner/ScannerScreen'

import { AccountPage } from './pages/AccountPage'
import { useAccount } from './pages/useAccount'
import { ManualComparisonPage } from './pages/ManualComparisonPage'
import { SavingsRadar } from './pages/SavingsRadar'
import type { ProductInput } from './schemas/rinde.schemas'

type Tab = Destino

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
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
  const [draft, setDraft] = useState<readonly Partial<ProductInput>[]>([])
  const online = useOnline()
  const { user, isInspector } = useAccount(supabase)

  function openManual(products: readonly Partial<ProductInput>[]) {
    setDraft(products)
    setTab('manual')
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2">
          <span aria-hidden="true" className="precio grid size-9 place-items-center rounded-lg bg-percha text-2xl">R</span>
          <span className="titular text-2xl">Rinde</span>
        </h1>
        <EstadoApp online={online} iaLista={isGeminiConfigured()} />
      </header>

      <main className="flex-1">
        {tab === 'escaner' && (
          <div className="space-y-8">
            <ScannerScreen onAjusteManual={openManual} onSignIn={() => setTab('cuenta')} />
            <CasosOffline onProbar={openManual} />
          </div>
        )}
        {tab === 'manual' && <ManualComparisonPage initialProducts={draft} />}
        {tab === 'radar' && <SavingsRadar key={user?.id ?? 'guest'} isInspector={isInspector} onOpenScanner={() => setTab('escaner')} />}
        {tab === 'cuenta' && <AccountPage client={supabase} user={user} online={online} iaLista={isGeminiConfigured()} />}
      </main>
      <BarraInferior actual={tab} onIr={setTab} />
    </div>
  )
}
