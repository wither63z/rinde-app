import type { ReactNode } from 'react'
import { dinero } from '../../../src/lib/formato'
import { Aceite, Arroz, Atun, Cafe, Galletas, Leche } from './Alimentos'
import { Letras, TINTA } from './Cuerpo'
import { Champu, Detergente, Jabon } from './Hogar'

/** Posición, precio ficticio y ancho de cada envase en la percha de 1600 unidades. El centro es lo que se ve en el teléfono. */
const FILA: readonly (readonly [x: number, ancho: number, precio: number, Envase: ReactNode])[] = [
  [24, 84, 1.05, <Leche />], [140, 112, 3.2, <Arroz peso="5 lb" verde />], [286, 172, 2.1, <Galletas />], [492, 90, 4.35, <Cafe />],
  [614, 112, 4.5, <Detergente peso="1 kg" />], [752, 150, 8.75, <Detergente peso="2 kg" grande />], [934, 78, 3.3, <Champu />],
  [1048, 104, 1.4, <Atun />], [1186, 76, 2.99, <Aceite />], [1296, 112, 3, <Arroz peso="2 kg" />], [1446, 88, 2.6, <Jabon />],
]

export function Etiqueta({ x, precio }: { x: number; precio: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-42" y="4" width="84" height="38" rx="4" fill="var(--color-percha)" stroke="#fff" strokeWidth="2" />
      <Letras x={0} y={32} t={25}>{dinero(precio)}</Letras>
    </g>
  )
}

/** Percha de supermercado de lado a lado: envases dibujados con los colores de la marca y su cartel. Decorativa. */
export function Percha({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 -212 1600 262" preserveAspectRatio="xMidYMax slice" className={`block w-full ${className}`}>
      {FILA.map(([x, , , Envase], i) => (
        <g key={x} transform={`translate(${x} 0)`}><g className="envase" style={{ animationDelay: `${i * 55}ms` }}>{Envase}</g></g>
      ))}
      <rect y="-1" width="1600" height="52" fill={TINTA} />
      <rect y="-1" width="1600" height="4" fill="#fff" opacity=".25" />
      {FILA.map(([x, ancho, precio]) => <Etiqueta key={x} x={x + ancho / 2} precio={precio} />)}
    </svg>
  )
}
