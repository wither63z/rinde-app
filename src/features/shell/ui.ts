/** Clases compartidas (DESIGN.md) para que formularios y tarjetas se vean y midan igual en todas las pantallas. */
export const ui = {
  campo:
    'block h-12 w-full min-w-0 rounded-xl border border-borde-control bg-white px-3.5 text-base text-tinta placeholder:text-gris transition-shadow focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta aria-[invalid=true]:ring-oferta/15',
  area:
    'block min-h-28 w-full min-w-0 rounded-xl border border-borde-control bg-white p-3.5 text-base text-tinta focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta',
  etiqueta: 'block space-y-1.5 text-sm font-semibold text-tinta',
  ayuda: 'block text-sm font-normal text-gris',
  error: 'block text-sm font-medium text-oferta',
  tarjeta: 'rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)] sm:p-5',
  titulo: 'titular text-3xl',
  subtitulo: 'titular text-xl',
  primario:
    'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-tinta px-5 text-base font-bold text-white transition-transform duration-150 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto',
  secundario:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)] transition-colors hover:bg-niebla disabled:opacity-50',
  insignia: 'precio inline-block rounded-md bg-percha px-2 py-1 text-sm text-tinta',
} as const
