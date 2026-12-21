import { Descargas } from './Descargas'
import { Navegacion } from './Navegacion'
import { PhoneDuel } from './PhoneDuel'

export function Hero() {
  return (
    <header id="inicio" className="bg-white">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:min-h-11 focus:absolute focus:top-2 focus:left-2 focus:bg-percha focus:p-2">
        Saltar al contenido
      </a>
      <Navegacion />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-6 pb-12 md:pt-10 md:pb-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <p className="text-lg font-semibold">App para comparar productos en Ecuador</p>
          <h1 className="titular mt-3 max-w-[15ch] text-[clamp(2.9rem,8.5vw,6.5rem)] text-balance">
            El formato ahorro no siempre ahorra.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">
            Rinde es una app que compara dos productos con una foto y te dice cuál cuesta menos por gramo, mililitro o unidad, con IVA y promociones.
          </p>
          <div className="mt-7">
            <Descargas />
          </div>
          <p className="mt-4 text-sm text-gris">Es gratis. Para comparar no necesitas crear una cuenta.</p>
        </div>
        <PhoneDuel />
      </div>
    </header>
  )
}
