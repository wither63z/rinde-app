import { ENLACES } from './config'

const SECCIONES = [
  ['#como-funciona', 'Cómo funciona'],
  ['#problema', 'El problema'],
  ['#ecosistema', 'Funciones'],
  ['#seguridad', 'Confianza'],
] as const

export function Marca({ pie = false }: { pie?: boolean }) {
  return (
    <a href="#inicio" aria-label={pie ? 'Rinde, volver al inicio' : undefined} className="flex min-h-11 items-center gap-2 font-extrabold">
      <img src="/icons/icono-192.png" alt="" width="32" height="32" className="size-8 rounded-md" />
      <span className="titular text-2xl">Rinde</span>
    </a>
  )
}

/** Barra superior: marca, secciones (desde 768 px) y la acción principal. */
export function Navegacion() {
  return (
    <nav aria-label="Principal" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
      <Marca />
      <ul className="hidden gap-1 md:flex">
        {SECCIONES.map(([href, texto]) => (
          <li key={href}>
            <a href={href} className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-white/15 focus-visible:outline-white">{texto}</a>
          </li>
        ))}
      </ul>
      <a href={ENLACES.app} className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 font-semibold text-tinta hover:bg-niebla focus-visible:outline-white">
        Abrir Rinde
      </a>
    </nav>
  )
}
