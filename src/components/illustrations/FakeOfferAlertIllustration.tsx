import { a11y, type IlustracionProps } from './tipos'

/** Cartel de «oferta» sobre un envase que se encoge (reduflación) con señal de alerta. */
export function FakeOfferAlertIllustration({ size = 160, className, titulo }: IlustracionProps) {
  return (
    <svg viewBox="0 0 160 120" width={size} height={(size * 3) / 4} className={className} {...a11y(titulo)}>
      <ellipse cx="80" cy="108" rx="62" ry="7" fill="var(--color-niebla)" />
      <rect x="26" y="30" width="44" height="72" rx="8" fill="none" stroke="var(--color-borde)" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="34" y="46" width="34" height="56" rx="7" fill="var(--color-tinta)" />
      <path d="M74 66h10m-4-4 4 4-4 4" stroke="var(--color-gris)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M92 26h42l8 12-8 12H92z" fill="var(--color-oferta)" />
      <path d="M100 38h28" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M113 60 132 94H94z" fill="var(--color-percha)" stroke="var(--color-tinta)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M113 72v10" stroke="var(--color-tinta)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="113" cy="88" r="2.5" fill="var(--color-tinta)" />
    </svg>
  )
}
