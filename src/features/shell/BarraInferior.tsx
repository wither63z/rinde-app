import BotMessageSquare from 'lucide-react/icons/bot-message-square'
import Radar from 'lucide-react/icons/radar'
import ScanLine from 'lucide-react/icons/scan-line'
import UserRound from 'lucide-react/icons/user-round'
import type { LucideIcon } from 'lucide-react'

/** Pantallas de la app. Manual vive dentro del Escáner: no tiene botón propio en la barra. */
export type Destino = 'escaner' | 'manual' | 'radar' | 'rindi' | 'cuenta'
type Item = readonly [Destino, string, LucideIcon]

const ESCANER: Item = ['escaner', 'Escáner', ScanLine]
const RADAR: Item = ['radar', 'Radar', Radar]
const RINDI: Item = ['rindi', 'Rindi', BotMessageSquare]
const CUENTA: Item = ['cuenta', 'Cuenta', UserRound]

interface Props {
  actual: Destino
  onIr: (d: Destino) => void
  insignias?: Partial<Record<Destino, string | null>>
  /** Rindi en la barra (preferencia de Cuenta); si no, es un botón flotante. */
  conRindi?: boolean
}

function Boton({ item: [id, etiqueta, Icono], actual, onIr, insignia }: { item: Item; insignia?: string | null } & Pick<Props, 'actual' | 'onIr'>) {
  const activo = actual === id
  return (
    <li className="flex-1">
      <button type="button" data-tour={id} aria-current={activo ? 'page' : undefined} aria-describedby={insignia ? `insignia-${id}` : undefined}
        onClick={() => onIr(id)}
        className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-2 lg:text-base lg:hover:bg-niebla ${activo ? 'font-bold text-tinta' : 'font-semibold text-gris'}`}>
        <span className={`relative grid h-8 w-12 place-items-center rounded-full transition-colors duration-150 lg:w-10 ${activo ? 'bg-tinta text-white' : 'text-gris'}`}>
          <Icono aria-hidden="true" size={20} strokeWidth={2.25} />
          {insignia && (
            <span aria-hidden="true" data-insignia={id}
              className="absolute -top-1.5 right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-oferta px-1 text-[0.7rem] leading-none font-bold text-white ring-2 ring-white lg:-right-1.5">
              {insignia}
            </span>
          )}
        </span>
        <span className={activo ? 'text-tinta' : 'text-gris'}>{etiqueta}</span>
      </button>
      {insignia && <span id={`insignia-${id}`} className="sr-only">{insignia === '+9' ? 'Más de 9' : insignia} sin leer</span>}
    </li>
  )
}

/**
 * Teléfono: barra inferior con el Escáner al centro (relleno amarillo solo cuando estás en él).
 * PC: menú lateral normal, con el Escáner primero y el mismo estado activo que las demás secciones.
 */
export function BarraInferior({ actual, onIr, insignias = {}, conRindi = false }: Props) {
  const escanerActivo = actual === 'escaner' || actual === 'manual'
  const izquierda = conRindi ? [RADAR, RINDI] : [RADAR]
  return (
    <nav aria-label="Secciones de Rinde"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-borde bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-y-0 lg:right-auto lg:w-56 lg:border-t-0 lg:border-r lg:pt-24">
      <ul className="hidden lg:flex lg:flex-col lg:gap-1 lg:px-3">
        {[ESCANER, ...izquierda, CUENTA].map((it) => (
          <Boton key={it[0]} item={it} actual={escanerActivo ? 'escaner' : actual} onIr={onIr} insignia={insignias[it[0]]} />
        ))}
      </ul>
      <div className="mx-auto grid max-w-md grid-cols-[1fr_auto_1fr] items-end lg:hidden">
        <ul className="flex">
          {izquierda.map((it) => <Boton key={it[0]} item={it} actual={actual} onIr={onIr} insignia={insignias[it[0]]} />)}
        </ul>
        <button type="button" data-tour="escaner" aria-current={escanerActivo ? 'page' : undefined} onClick={() => onIr('escaner')}
          className={`mx-2 flex -translate-y-3 flex-col items-center gap-1 text-xs ${escanerActivo ? 'font-bold text-tinta' : 'font-semibold text-gris'}`}>
          <span className={`grid size-16 place-items-center rounded-full shadow-[0_6px_16px_-6px_rgb(19_35_63/.5)] ring-4 ring-white ${escanerActivo ? 'bg-percha text-tinta' : 'border-2 border-percha bg-white text-tinta'}`}>
            <ScanLine aria-hidden="true" size={28} strokeWidth={2.25} />
          </span>
          Escáner
        </button>
        <ul className={conRindi || actual === 'rindi' ? 'flex' : 'flex pr-14'}>
          <Boton item={CUENTA} actual={actual} onIr={onIr} insignia={insignias.cuenta} />
        </ul>
      </div>
    </nav>
  )
}
