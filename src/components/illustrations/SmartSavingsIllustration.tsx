import { a11y, type IlustracionProps } from './tipos'

/** Producto ganador con su ahorro real (precio por unidad que baja). */
export function SmartSavingsIllustration({ size = 160, className, titulo }: IlustracionProps) {
  return (
    <svg viewBox="0 0 160 120" width={size} height={(size * 3) / 4} className={className} {...a11y(titulo)}>
      <ellipse cx="80" cy="108" rx="62" ry="7" fill="var(--color-niebla)" />
      <rect x="54" y="30" width="52" height="72" rx="10" fill="var(--color-white, #fff)" stroke="var(--color-rinde)" strokeWidth="4" />
      <rect x="64" y="48" width="32" height="20" rx="3" fill="var(--color-percha)" />
      <path d="M66 80h28M66 88h18" stroke="var(--color-borde)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="108" cy="30" r="16" fill="var(--color-rinde)" />
      <path d="m100 30 5 5 10-10" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 40l12 14 10-8 14 18" stroke="var(--color-rinde)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 64h8v-8" stroke="var(--color-rinde)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="132" cy="74" r="9" fill="var(--color-percha)" />
      <text x="132" y="78" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--color-tinta)" fontFamily="inherit">$</text>
    </svg>
  )
}
