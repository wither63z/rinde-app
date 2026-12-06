import { useEffect, useState } from 'react'
import { calculateRealCost, verdictText } from './lib/calculateRealCost'
import { offlineComparisons } from './data/offlineComparisons'
import { isSupabaseConfigured } from './services/supabaseClient'
import { isGeminiConfigured } from './services/geminiRinde'
import { ScannerScreen } from './features/scanner/ScannerScreen'

type Tab = 'escaner' | 'radar'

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

function OfflineDemo() {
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
          </article>
        )
      })}
    </section>
  )
}

export default function App() {
  const [tab, setTab] = useState<Tab>('escaner')
  const online = useOnline()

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

      <nav className="grid grid-cols-2 gap-2">
        {(['escaner', 'radar'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg py-2 font-medium ${tab === t ? 'bg-rinde-ink text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}
          >
            {t === 'escaner' ? 'Escáner' : 'Radar de Ahorro'}
          </button>
        ))}
      </nav>

      <main className="flex-1">
        {tab === 'escaner' ? (
          <div className="space-y-8">
            <ScannerScreen />
            <OfflineDemo />
          </div>
        ) : (
          <p className="text-slate-500">Radar de Ahorro: pendiente (rama feat/radar-ahorro-landing).</p>
        )}
      </main>
    </div>
  )
}
