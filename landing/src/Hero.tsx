import { ENLACES, MOTIVO_SIN_APK } from './config'
import { PhoneDuel } from './PhoneDuel'

export function Marca() {
  return (
    <a href="#inicio" className="flex min-h-11 items-center gap-2 font-extrabold">
      <span aria-hidden="true" className="precio grid size-8 place-items-center rounded-md bg-percha text-xl">R</span>
      <span className="titular text-2xl">Rinde</span>
    </a>
  )
}

export function Descargas({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <a
          href={ENLACES.app}
          className={`inline-flex min-h-12 items-center rounded-lg px-5 font-semibold ${claro ? 'bg-percha text-tinta hover:bg-[#ffe27a] focus-visible:outline-percha' : 'bg-tinta text-white hover:bg-[#1f3560]'}`}
        >
          Probar en el navegador
        </a>
        {ENLACES.apk ? (
          <a href={ENLACES.apk} className="inline-flex min-h-12 items-center rounded-lg bg-percha px-5 font-semibold text-tinta">
            Descargar APK para Android
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-describedby="motivo-apk"
            className={`min-h-12 cursor-not-allowed rounded-lg border-2 border-dashed px-5 font-semibold ${claro ? 'border-white/50 text-white/80' : 'border-gris/50 text-gris'}`}
          >
            APK para Android: pronto
          </button>
        )}
      </div>
      {!ENLACES.apk && (
        <p id="motivo-apk" className={`text-sm ${claro ? 'text-white/80' : 'text-gris'}`}>{MOTIVO_SIN_APK}</p>
      )}
    </div>
  )
}

const NAV = [
  ['#como-funciona', 'Cómo funciona'],
  ['#funciones', 'Funciones'],
  ['#seguridad', 'Seguridad'],
] as const

export function Hero() {
  return (
    <header id="inicio" className="bg-white">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-percha focus:p-2">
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

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 md:grid-cols-[1.15fr_1fr] md:pt-16">
        <div className="max-w-[34rem]">
          <h1 className="titular text-[clamp(3rem,9vw,5.6rem)]">
            El formato ahorro no siempre ahorra.
          </h1>
          <p className="mt-6 max-w-[30rem] text-lg text-gris">
            Toma una foto a dos productos en la percha. Rinde lee el precio y el contenido, calcula cuánto
            pagas por gramo, mililitro o lavada, y te dice cuál conviene. También avisa cuando una oferta
            esconde menos producto.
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
