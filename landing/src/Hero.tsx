import { Descargas } from './Descargas'
import { Navegacion } from './Navegacion'
import { PhoneDuel } from './PhoneDuel'
import { Percha } from './productos/Percha'

export function Hero() {
  return (
    <header id="inicio" className="overflow-hidden bg-percha">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:min-h-11 focus:absolute focus:top-2 focus:left-2 focus:bg-white focus:p-2">
        Saltar al contenido
      </a>
      <Navegacion />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-6 pb-10 md:pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <p className="text-lg font-semibold">App para comparar productos en Ecuador</p>
          <h1 className="titular mt-3 max-w-[15ch] text-[clamp(2.9rem,8.5vw,6.5rem)] text-balance">
            El formato ahorro no siempre ahorra.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">
            Toma una foto de dos productos y Rinde te dice cuál cuesta menos por la misma cantidad.
          </p>
          <div className="mt-7">
            <Descargas />
          </div>
          <p className="mt-4 text-sm">Gratis. Sin crear una cuenta para comparar a mano.</p>
        </div>
        <PhoneDuel />
      </div>
      <Percha className="h-56 md:h-auto" />
    </header>
  )
}
