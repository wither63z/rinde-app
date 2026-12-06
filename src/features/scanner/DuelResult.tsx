import { verdictText } from '../../lib/calculateRealCost'
import type { AiProductExtraction } from '../../schemas/rinde.schemas'
import type { DuelState } from './useDuelScan'

type Outcome = Extract<DuelState, { fase: 'resultado' }>['outcome']

const dinero = (n: number) => n.toLocaleString('es', { maximumFractionDigits: 4 })

function ProductoLeido({ letra, p, gana }: { letra: string; p: AiProductExtraction; gana: boolean }) {
  return (
    <li className={`rounded-xl border bg-white p-3 ${gana ? 'border-rinde-win ring-2 ring-rinde-win' : 'border-slate-200'}`}>
      <p className="text-xs font-semibold text-slate-500">
        Producto {letra} {gana && <span className="text-rinde-win">· Ganador</span>}
      </p>
      <p className="font-semibold">{p.product_name}</p>
      <p className="text-sm text-slate-700">
        {dinero(p.price)} por {dinero(p.quantity)} {p.unit} → {dinero(p.price / p.quantity)} por {p.unit === 'usos' ? 'uso' : p.unit}
      </p>
      {p.is_fake_offer_suspect && (
        <p className="mt-1 text-sm font-semibold text-rinde-warn">⚠ Posible oferta engañosa</p>
      )}
      {p.ai_notes && <p className="mt-1 text-xs text-slate-500">IA: {p.ai_notes}</p>}
    </li>
  )
}

/** Veredicto del duelo. Los números vienen de calculateRealCost, nunca de la IA. */
export function DuelResult({ outcome }: { outcome: Outcome }) {
  const [a, b] = outcome.extraction.products
  const c = outcome.comparison
  const ganador = c?.ok ? c.winner : null

  return (
    <section aria-live="polite" className="space-y-3">
      {c === null && (
        <p className="rounded-xl bg-amber-50 p-3 text-amber-900">
          Solo se detectó un producto. Agrega la foto del otro para compararlos.
        </p>
      )}
      {c && !c.ok && <p className="rounded-xl bg-red-50 p-3 font-semibold text-rinde-warn">{c.message}</p>}
      {c?.ok && (
        <p className="rounded-xl bg-green-50 p-4 text-lg font-bold text-rinde-win">{verdictText(c)}</p>
      )}
      <ul className="space-y-2">
        {a && <ProductoLeido letra="A" p={a} gana={ganador === 'A'} />}
        {b && <ProductoLeido letra="B" p={b} gana={ganador === 'B'} />}
      </ul>
    </section>
  )
}
