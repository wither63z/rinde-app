import BotMessageSquare from 'lucide-react/icons/bot-message-square'
import LifeBuoy from 'lucide-react/icons/life-buoy'

/** Ayuda y guía rápida: lleva a Rindi. Solo props. */
export function TarjetaAyuda({ onAbrirRindi, repetir }: { repetir: () => void; onAbrirRindi: () => void }) {
  return (
    <section className="panel-rinde space-y-3" aria-labelledby="t-ayuda">
      <h2 id="t-ayuda" className="titular flex items-center gap-2 text-lg"><LifeBuoy aria-hidden="true" size={20} /> Ayuda y guía rápida</h2>
      <p className="text-sm text-gris">Rindi te ayuda a moverte por la app y a entender ofertas, IVA y unidades en Ecuador.</p>
      <button type="button" onClick={onAbrirRindi} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-percha px-4 font-semibold text-tinta">
        <BotMessageSquare aria-hidden="true" size={18} /> Abrir Rindi
      </button>
      <button type="button" className="block min-h-11 font-semibold underline underline-offset-4" onClick={repetir}>
        Repetir bienvenida inicial
      </button>
    </section>
  )
}
