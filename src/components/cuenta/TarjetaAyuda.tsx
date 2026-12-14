import BotMessageSquare from 'lucide-react/icons/bot-message-square'

/** Ayuda y guía rápida: lleva a Rindi. Solo props. */
export function TarjetaAyuda({ onAbrirRindi }: { onAbrirRindi: () => void }) {
  return (
    <section className="panel-rinde flex flex-wrap items-center justify-between gap-3" aria-labelledby="t-ayuda">
      <div className="min-w-0">
        <h2 id="t-ayuda" className="titular text-lg">Ayuda y guía rápida</h2>
        <p className="text-sm text-gris">Rindi te ayuda a moverte por la app y a entender ofertas, IVA y unidades en Ecuador.</p>
      </div>
      <button type="button" onClick={onAbrirRindi} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-percha px-4 font-semibold text-tinta">
        <BotMessageSquare aria-hidden="true" size={18} /> Abrir Rindi
      </button>
    </section>
  )
}
