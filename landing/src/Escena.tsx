import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import { costoUnitario } from '../../src/lib/formato'
import { DUELO_JUGOS } from './pasos/duelo'
import { Refrigerador } from './productos/Refrigerador'

/** Portada: el refrigerador y, encima, el veredicto que calcula el motor con los dos jugos. */
export function Escena() {
  const d = DUELO_JUGOS
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <Refrigerador className="mx-auto block h-auto max-h-[max(34rem,calc(100svh-6.5rem))] w-full" />
      {d.ok && (
        <div className="duel-late absolute right-0 bottom-[7%] w-[15.5rem] rounded-2xl bg-white p-4 text-tinta shadow-[0_16px_40px_-12px_rgb(16_41_28/.55)] md:-right-2">
          <p className="veredicto flex items-center gap-2 text-3xl text-rinde"><CircleCheckBig aria-hidden="true" className="size-7 shrink-0" /> Conviene el de {d.ganador === 'A' ? '1 L' : '2 L'}</p>
          <p className="mt-2 text-sm font-semibold">{costoUnitario(d.a.costoUnitario * 100)} frente a {costoUnitario(d.b.costoUnitario * 100)} por 100 ml</p>
        </div>
      )}
    </div>
  )
}
