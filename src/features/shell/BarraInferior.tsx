import BotMessageSquare from 'lucide-react/icons/bot-message-square'
import Calculator from 'lucide-react/icons/calculator'
import Radar from 'lucide-react/icons/radar'
import ScanLine from 'lucide-react/icons/scan-line'
import UserRound from 'lucide-react/icons/user-round'
import type { LucideIcon } from 'lucide-react'

export const DESTINOS = [
  ['escaner', 'Escáner', ScanLine],
  ['manual', 'Manual', Calculator],
  ['radar', 'Radar', Radar],
  ['rindi', 'Rindi', BotMessageSquare],
  ['cuenta', 'Cuenta', UserRound],
] as const satisfies readonly (readonly [string, string, LucideIcon])[]
export type Destino = (typeof DESTINOS)[number][0]

/** Navegación inferior fija, al alcance del pulgar. */
export function BarraInferior({ actual, onIr, insignias = {} }: {
  actual: Destino; onIr: (d: Destino) => void; insignias?: Partial<Record<Destino, string | null>>
}) {
  return (
    <nav
      aria-label="Secciones de Rinde"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-borde bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-56 lg:border-t-0 lg:border-r lg:pt-24"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 lg:grid-cols-1 lg:gap-1 lg:px-3">
        {DESTINOS.map(([id, etiqueta, Icono]) => {
          const activo = actual === id
          const insignia = insignias[id]
          return (
            <li key={id}>
              <button
                type="button"
                aria-current={activo ? 'page' : undefined}
                aria-describedby={insignia ? `insignia-${id}` : undefined}
                onClick={() => onIr(id)}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs lg:min-h-12 ${activo ? 'font-bold text-tinta' : 'font-semibold text-gris'} lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-2 lg:text-base lg:hover:bg-niebla`}
              >
                <span
                  className={`relative grid h-8 w-12 place-items-center rounded-full lg:w-10 transition-colors duration-150 ${activo ? 'bg-tinta text-white' : 'text-gris'}`}
                >
                  <Icono aria-hidden="true" size={20} strokeWidth={2.25} />
                  {insignia && (
                    <span aria-hidden="true" data-insignia={id}
                      className="absolute -top-1.5 right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-oferta px-1 text-[0.7rem] leading-none font-bold text-white ring-2 ring-white lg:-right-1.5">
                      {insignia}
                    </span>
                  )}
                </span>
                <span className={activo ? 'text-tinta lg:font-bold' : 'text-gris'}>{etiqueta}</span>
              </button>
              {insignia && <span id={`insignia-${id}`} className="sr-only">{insignia === '+9' ? 'Más de 9' : insignia} sin leer</span>}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
