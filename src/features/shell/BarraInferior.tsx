import Calculator from 'lucide-react/icons/calculator'
import Radar from 'lucide-react/icons/radar'
import ScanLine from 'lucide-react/icons/scan-line'
import UserRound from 'lucide-react/icons/user-round'
import type { LucideIcon } from 'lucide-react'

export const DESTINOS = [
  ['escaner', 'Escáner', ScanLine],
  ['manual', 'Manual', Calculator],
  ['radar', 'Radar', Radar],
  ['cuenta', 'Cuenta', UserRound],
] as const satisfies readonly (readonly [string, string, LucideIcon])[]
export type Destino = (typeof DESTINOS)[number][0]

/** Navegación inferior fija, al alcance del pulgar. */
export function BarraInferior({ actual, onIr }: { actual: Destino; onIr: (d: Destino) => void }) {
  return (
    <nav
      aria-label="Secciones de Rinde"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-borde bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-56 lg:border-t-0 lg:border-r lg:pt-24"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 lg:grid-cols-1 lg:gap-1 lg:px-3">
        {DESTINOS.map(([id, etiqueta, Icono]) => {
          const activo = actual === id
          return (
            <li key={id}>
              <button
                type="button"
                aria-current={activo ? 'page' : undefined}
                onClick={() => onIr(id)}
                className="flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-2 lg:text-base lg:hover:bg-niebla"
              >
                <span
                  className={`grid h-8 w-14 place-items-center rounded-full lg:w-10 transition-colors duration-150 ${activo ? 'bg-tinta text-white' : 'text-gris'}`}
                >
                  <Icono aria-hidden="true" size={20} strokeWidth={2.25} />
                </span>
                <span className={activo ? 'text-tinta lg:font-bold' : 'text-gris'}>{etiqueta}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
