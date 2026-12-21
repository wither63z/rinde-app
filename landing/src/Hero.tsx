import { ENLACES, MOTIVO_SIN_APK } from './config'
import { PhoneDuel } from './PhoneDuel'
import { BotonIphone } from './BotonIphone'

export function Marca({ pie = false }: { pie?: boolean }) {
  return (
    <a href="#inicio" aria-label={pie ? "Rinde, volver al inicio" : undefined} className="flex min-h-11 items-center gap-2 font-extrabold">
      <img src="/icons/icono-192.png" alt="" width="32" height="32" className="size-8 rounded-md" />
      <span className="titular text-2xl">Rinde</span>
    </a>
  )
}

export function Descargas({ claro = false }: { claro?: boolean }) {
  const motivo = claro ? "motivo-apk-pie" : "motivo-apk-inicio"
  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <a
          href={ENLACES.app} aria-label={claro ? "Probar en el navegador (pie de página)" : undefined}
          className={`inline-flex min-h-12 items-center justify-center rounded-lg px-5 font-semibold ${claro ? 'bg-percha text-tinta hover:bg-[#ffe27a] focus-visible:outline-percha' : 'bg-tinta text-white hover:bg-[#1f3560]'}`}
        >
          Probar en el navegador
        </a>
        {ENLACES.apk ? (
          <a href={ENLACES.apk} aria-label={claro ? "Descargar para Android (APK) desde el pie" : undefined} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-percha px-5 font-semibold text-tinta">
            Descargar para Android (APK)
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-describedby={motivo}
            className={`min-h-12 cursor-not-allowed rounded-lg border-2 border-dashed px-5 font-semibold ${claro ? 'border-white/70 text-white/85' : 'border-gris text-gris'}`}
          >
            APK para Android: pronto
          </button>
        )}
        <BotonIphone claro={claro} />
      </div>
      {!ENLACES.apk && (
        <p id={motivo} className={`text-sm ${claro ? 'text-white/80' : 'text-gris'}`}>{MOTIVO_SIN_APK}</p>
      )}
    </div>
  )
}

const NAV = [
  ['#como-funciona', 'Cómo funciona'],
  ['#funciones', 'Funciones'],
  ['#seguridad', 'Privacidad'],
] as const

export function Hero() {
  return (
    <header id="inicio" className="bg-white">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:min-h-11 focus:absolute focus:top-2 focus:left-2 focus:bg-percha focus:p-2">
        Saltar al contenido
      </a>
      <nav aria-label="Principal" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Marca />
        <ul className="hidden gap-1 md:flex">
          {NAV.map(([href, texto]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center rounded-md px-3 font-medium hover:bg-niebla">{texto}</a>
            </li>
          ))}
        </ul>
        <a href={ENLACES.app} className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold underline underline-offset-4">
          Abrir la app
        </a>
      </nav>

      <div className="mx-auto grid max-w-6xl items-center gap-8 md:gap-12 px-5 pt-8 pb-12 md:pb-20 md:grid-cols-[1.15fr_1fr] md:pt-16">
        <div className="max-w-[34rem]">
          <h1 className="titular text-[clamp(2.75rem,8.5vw,5.4rem)] text-balance">
            El formato ahorro no siempre ahorra.
          </h1>
          <p className="mt-4 max-w-[32rem] text-lg leading-relaxed text-tinta">
            Fotografía dos productos en la percha. Rinde compara el precio por peso, volumen o unidad.
          </p>
          <p className="mt-3 max-w-[32rem] leading-relaxed text-gris">
            Si ya guardaste ese producto, puedes detectar si trae menos por el mismo precio.
          </p>
          <div className="mt-8">
            <Descargas />
          </div>
        </div>
        <PhoneDuel />
      </div>
    </header>
  )
}
