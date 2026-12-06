import { a11y, type IlustracionProps } from './tipos'

/** Dos productos frente a frente con el visor de escaneo. Colores de marca (DESIGN.md). */
export function CompareDuelIllustration({ size = 160, className, titulo }: IlustracionProps) {
  return (
    <svg viewBox="0 0 160 120" width={size} height={(size * 3) / 4} className={className} {...a11y(titulo)}>
      <ellipse cx="80" cy="108" rx="66" ry="7" fill="var(--color-niebla)" />
      <rect x="22" y="34" width="38" height="68" rx="8" fill="var(--color-tinta)" />
      <rect x="28" y="50" width="26" height="22" rx="3" fill="var(--color-percha)" />
      <rect x="100" y="24" width="40" height="78" rx="8" fill="var(--color-white, #fff)" stroke="var(--color-tinta)" strokeWidth="3" />
      <rect x="107" y="42" width="26" height="24" rx="3" fill="var(--color-percha)" />
      <path d="M40 22h10M45 17v10" stroke="var(--color-rinde)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="64" r="15" fill="var(--color-tinta)" />
      <text x="80" y="69" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--color-percha)" fontFamily="inherit">VS</text>
      <path d="M8 12v-6h6M152 12v-6h-6M8 96v6h6M152 96v6h-6" stroke="var(--color-rinde)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}
