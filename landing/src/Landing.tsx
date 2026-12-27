import { ComoFunciona } from './ComoFunciona'
import { ENLACES } from './config'
import { Descargas } from './Descargas'
import { Funciones } from './Funciones'
import { Hero } from './Hero'
import { Marca } from './Navegacion'
import { Percha } from './productos/Percha'
import { OportunidadEcuador } from './OportunidadEcuador'
import { Rindi } from './Rindi'
import { Seguridad } from './Seguridad'
import { Trampas } from './Trampas'
import { useAparecer } from './useAparecer'
import { Videos } from './Videos'

const PIE = [['#seguridad', 'Privacidad'], [`${ENLACES.repo}/issues`, 'Soporte'], [ENLACES.repo, 'Código en GitHub']] as const

export function Landing() {
  useAparecer()
  return (
    <>
      <Hero />
      <main id="contenido" className="overflow-x-clip">
        <Trampas />
        <OportunidadEcuador />
        <ComoFunciona />
        <Videos />
        <Rindi />
        <Funciones />
        <Seguridad />
        <section aria-labelledby="cierre" className="bg-portada pt-16 md:pt-28">
          <div className="mx-auto max-w-7xl px-5">
            <h2 id="cierre" data-aparece="" className="titular max-w-[16ch] text-[clamp(2.75rem,7vw,5.75rem)] text-balance">
              La próxima vez que veas <span className="cartel">«oferta»,</span> compara primero.
            </h2>
            <div data-aparece="" className="mt-8">
              <Descargas pie />
            </div>
          </div>
          <div data-aparece="quieto" className="mt-14 md:mt-20"><Percha className="h-56 md:h-auto" /></div>
        </section>
      </main>
      <footer className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-gris md:flex-row md:items-center md:justify-between">
          <Marca pie />
          <p>Los productos y precios de los ejemplos son inventados.</p>
          <nav aria-label="Pie" className="flex flex-wrap gap-x-5">
            {PIE.map(([href, texto]) => (
              <a key={texto} href={href} className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4">{texto}</a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  )
}
