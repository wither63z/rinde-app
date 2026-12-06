import { useEffect, useState } from 'react'
import { calculateRealCost, verdictText } from './lib/calculateRealCost'
import { offlineComparisons } from './data/offlineComparisons'
import { isSupabaseConfigured, supabase } from './services/supabaseClient'
import { isGeminiConfigured } from './services/geminiRinde'
import { ScannerScreen } from './features/scanner/ScannerScreen'

import { AccountPage } from './pages/AccountPage'
import { useAccount } from './pages/useAccount'
import { ManualComparisonPage } from './pages/ManualComparisonPage'
import { SavingsRadar } from './pages/SavingsRadar'
import type { ProductInput } from './schemas/rinde.schemas'

const tabs = [
  ['escaner', 'Escáner'],
  ['manual', 'Manual'],
  ['radar', 'Radar'],
  ['cuenta', 'Cuenta'],
] as const
type Tab = (typeof tabs)[number][0]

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

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${ok ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}
    >
      {label}: {ok ? 'sí' : 'no'}
    </span>
  )
}

function OfflineDemo({ onTry }: { onTry: (products: ProductInput[]) => void }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Respaldo offline (casos de demostración)</h2>
      {offlineComparisons.map((c) => {
        const r = calculateRealCost(c.productA, c.productB)
        return (
          <article key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{c.title}</p>
            <p className={`mt-1 font-semibold ${r.ok ? 'text-rinde-win' : 'text-rinde-warn'}`}>
              {r.ok ? verdictText(r) : r.message}
            </p>
            <button type="button" className="mt-2 text-sm font-medium underline"
              aria-label={`Probar ejemplo: ${c.title}`} onClick={() => onTry([c.productA, c.productB])}>
              Probar ejemplo
            </button>
          </article>
        )
      })}
    </section>
  )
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
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Rinde</h1>
        <div className="flex flex-wrap gap-2">
          <StatusPill ok={online} label="En línea" />
          <StatusPill ok={isSupabaseConfigured} label="Supabase" />
          <StatusPill ok={isGeminiConfigured()} label="Gemini" />
        </div>
      </header>

      <nav aria-label="Secciones de Rinde" className="grid grid-cols-4 gap-2">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            type="button"
            aria-current={tab === t ? 'page' : undefined}
            onClick={() => setTab(t)}
            className={`rounded-lg py-2 font-medium ${tab === t ? 'bg-rinde-ink text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="flex-1">
        {tab === 'escaner' && (
          <div className="space-y-8">
            <ScannerScreen onAjusteManual={openManual} onSignIn={() => setTab('cuenta')} />
            <OfflineDemo onTry={openManual} />
          </div>
        )}
        {tab === 'manual' && <ManualComparisonPage initialProducts={draft} />}
        {tab === 'radar' && <SavingsRadar key={user?.id ?? 'guest'} isInspector={isInspector} />}
        {tab === 'cuenta' && <AccountPage client={supabase} user={user} />}
      </main>
    </div>
  )
}
