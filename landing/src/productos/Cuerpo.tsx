import { useId, type ReactNode } from 'react'

export const TINTA = 'var(--color-tinta)'

/** Silueta de un envase apoyado en y=0: color, sombra a la derecha, brillo a la izquierda y contorno. Lo de dentro se recorta. */
export function Cuerpo({ d, w, h, color, children }: { d: string; w: number; h: number; color: string; children?: ReactNode }) {
  const id = useId()
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={color} />
      <g clipPath={`url(#${id})`}>
        {children}
        <rect x={w * 0.78} y={-h} width={w * 0.3} height={h} fill={TINTA} opacity=".16" />
        <rect x={w * 0.09} y={-h} width={w * 0.07} height={h} fill="#fff" opacity=".38" />
      </g>
      <path d={d} fill="none" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
    </g>
  )
}

export function Letras({ x, y, t = 16, color = TINTA, children }: { x: number; y: number; t?: number; color?: string; children: ReactNode }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={t} fontWeight="800" fill={color} style={{ fontStretch: '75%' }}>{children}</text>
}
