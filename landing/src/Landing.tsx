import { ComoFunciona } from './ComoFunciona'
import { ENLACES } from './config'
import { Funciones } from './Funciones'
import { Descargas, Hero, Marca } from './Hero'
import { Seguridad } from './Seguridad'

export function Landing() {
  return (
    <>
      <Hero />
      <main id="contenido">
        <ComoFunciona />
        <Funciones />
        <Seguridad />
        <section aria-labelledby="cierre" className="bg-tinta py-12 md:py-20 text-white">
          <div className="mx-auto max-w-6xl px-5">
            <h2 id="cierre" className="titular max-w-[16ch] text-5xl md:text-6xl">
              La próxima vez que veas «oferta», compara primero.
            </h2>
            <div className="mt-8">
              <Descargas claro />
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-gris md:flex-row md:items-center md:justify-between">
        <Marca pie />
        <p>Los productos y precios de esta página son ejemplos ficticios.</p>
        <nav aria-label="Pie" className="flex flex-wrap gap-x-5">
          <a href="#seguridad" className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4">Privacidad</a>
          <a href={`${ENLACES.repo}/issues`} className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4">Soporte</a>
          <a href={ENLACES.repo} className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4">Código en GitHub</a>
        </nav>
      </footer>
    </>
  )
}
