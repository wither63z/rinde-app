import { Arroz, Atun, Cafe } from '../productos/Alimentos'
import { TINTA } from '../productos/Cuerpo'
import { Etiqueta } from '../productos/Percha'
import { Champu } from '../productos/Hogar'
import { ARROZ } from '../pasos/duelo'

/** Dos fundas de arroz ficticio dentro del encuadre. La repisa de arriba solo asoma cuando la cámara ocupa toda la pantalla. */
export function PerchaArroz({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 -196 360 262" preserveAspectRatio="xMidYMax meet" className={`block w-full bg-niebla ${className}`}>
      <g opacity=".45">
        <g transform="translate(28 -226)"><Cafe /></g>
        <g transform="translate(136 -226)"><Atun /></g>
        <g transform="translate(262 -226)"><Champu /></g>
      </g>
      <path d="M-4-227H364V-213H-4Z" fill="#fff" stroke={TINTA} strokeWidth="3" />
      <g transform="translate(46 0)"><Arroz peso="5 lb" destacado /></g>
      <g transform="translate(206 0) scale(.92)"><Arroz peso="2 kg" /></g>
      <path d="M-4 0H364V72H-4Z" fill="#fff" stroke={TINTA} strokeWidth="3" />
      <Etiqueta x={102} precio={ARROZ.A.price} />
      <Etiqueta x={258} precio={ARROZ.B.price} />
      <path d="M14-156V-182H40M346-156V-182H320M14-42V-16H40M346-42V-16H320" stroke="var(--color-principal)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
