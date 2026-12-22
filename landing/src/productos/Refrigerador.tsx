import type { ReactNode } from 'react'
import { JUGOS } from '../pasos/duelo'
import { Leche } from './Alimentos'
import { TINTA } from './Cuerpo'
import { Frutas, Huevos, Jugo, Lechuga, Queso, Salsa, Tomates, Yogur } from './Frescos'
import { Etiqueta } from './Percha'

/** [x, y del estante, escala, producto]: primero el interior y luego la puerta. */
const PRODUCTOS: readonly (readonly [number, number, number, ReactNode])[] = [
  [58, 196, 1, <Huevos />], [226, 196, 1, <Yogur rojo />], [306, 196, 0.98, <Queso />],
  [96, 392, 1, <Jugo peso="1 L" />], [248, 392, 1, <Jugo peso="2 L" grande />],
  [62, 566, 1, <Lechuga />], [190, 566, 1, <Tomates />], [318, 566, 0.62, <Leche />],
  [66, 688, 1, <Frutas />],
  [482, 236, 0.86, <Salsa />], [540, 236, 0.86, <Yogur />], [488, 452, 0.86, <Leche />], [488, 664, 0.95, <Jugo peso="1 L" />],
]

/** Refrigerador abierto con productos ficticios; el visor de la cámara encuadra los dos jugos que compara la portada. Decorativo. */
export function Refrigerador({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="8 8 622 752" className={className}>
      <path d="M452 24L606 54Q620 57 620 72V712Q620 726 606 729L452 744Z" fill="#fff" stroke={TINTA} strokeWidth="5" strokeLinejoin="round" />
      <path d="M470 62L600 84V700L470 712Z" fill="var(--color-niebla)" />
      <rect x="66" y="738" width="52" height="16" rx="4" fill={TINTA} /><rect x="352" y="738" width="52" height="16" rx="4" fill={TINTA} />
      <rect x="18" y="16" width="436" height="728" rx="30" fill="#fff" stroke={TINTA} strokeWidth="5" />
      <rect x="42" y="40" width="388" height="672" rx="14" fill="var(--color-interior, #d9e8fb)" />
      <rect x="176" y="40" width="120" height="12" rx="6" fill="#fff" />
      <path d="M176 52H296L388 712H84Z" fill="#fff" opacity=".45" />
      {[196, 392, 566].map((y) => <rect key={y} x="42" y={y} width="388" height="10" fill="#fff" stroke={TINTA} strokeWidth="3" />)}
      {PRODUCTOS.map(([x, y, escala, Producto], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${escala})`}><g className="envase" style={{ animationDelay: `${i * 50}ms` }}>{Producto}</g></g>
      ))}
      <rect x="52" y="600" width="368" height="100" rx="10" fill="#fff" fillOpacity=".5" stroke={TINTA} strokeWidth="3" />
      <rect x="196" y="612" width="80" height="9" rx="4.5" fill={TINTA} />
      {[[236, 40], [452, 40], [664, 40]].map(([y, alto]) => <rect key={y} x="470" y={(y ?? 0) - 24} width="130" height={alto} rx="6" fill="#fff" fillOpacity=".78" stroke={TINTA} strokeWidth="3" />)}
      <g transform="translate(0 394)"><Etiqueta x={137} precio={JUGOS.A.price} /><Etiqueta x={299} precio={JUGOS.B.price} /></g>
      <path d="M72 252V226H98M400 252V226H374M72 354V380H92M400 354V380H380" stroke="var(--color-principal)" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
