import BotMessageSquare from 'lucide-react/icons/bot-message-square'

/** Botón flotante para abrir Rindi sin ocupar un lugar en la barra. Solo props. */
export function RindiFlotante({ onAbrir, enPagina = false }: { onAbrir: () => void; enPagina?: boolean }) {
  return (
    <button type="button" data-tour="rindi" onClick={onAbrir} aria-label="Abrir Rindi, tu ayudante"
      className={`${enPagina ? 'self-end' : 'fixed right-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] z-20 lg:bottom-6'} grid size-14 shrink-0 place-items-center rounded-full bg-tinta text-white shadow-[0_8px_20px_-8px_rgb(19_35_63/.6)]`}>
      <BotMessageSquare aria-hidden="true" size={26} strokeWidth={2.25} />
    </button>
  )
}
