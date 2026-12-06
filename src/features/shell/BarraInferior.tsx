import { Calculator, Radar, ScanLine, UserRound, type LucideIcon } from 'lucide-react'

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
      className="fixed inset-x-0 bottom-0 z-10 border-t border-borde bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {DESTINOS.map(([id, etiqueta, Icono]) => {
          const activo = actual === id
          return (
            <li key={id}>
              <button
                type="button"
                aria-current={activo ? 'page' : undefined}
                onClick={() => onIr(id)}
                className="flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold"
              >
                <span
                  className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-150 ${activo ? 'bg-tinta text-white' : 'text-gris'}`}
                >
                  <Icono aria-hidden="true" size={20} strokeWidth={2.25} />
                </span>
                <span className={activo ? 'text-tinta' : 'text-gris'}>{etiqueta}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
