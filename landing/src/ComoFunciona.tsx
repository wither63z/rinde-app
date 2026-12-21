import WifiOff from 'lucide-react/icons/wifi-off'
import { ENLACES } from './config'
import { Encabezado } from './Encabezado'

const PASOS = [
  ['Toma una foto', 'De los dos productos con su precio.'],
  ['Revisa los datos', 'Rinde lee precio y cantidad. Tú confirmas.'],
  ['Elige el que rinde más', 'Ves cuál conviene y cuánto ahorras.'],
] as const

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="bg-niebla py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Cómo funciona" id="como-funciona" />

        <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-0">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className="border-t-4 border-tinta pt-5 md:pr-10">
              <span aria-hidden="true" className="precio text-[clamp(4rem,8vw,6.5rem)]">{i + 1}</span>
              <h3 className="mt-3 text-2xl font-bold">{titulo}</h3>
              <p className="mt-2 max-w-[36ch] text-gris">{texto}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 rounded-2xl bg-tinta p-6 text-white md:mt-16 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:p-10">
          <WifiOff aria-hidden="true" size={56} className="text-percha" />
          <div>
            <h3 className="titular text-3xl md:text-4xl">¿Sin señal? Compara igual</h3>
            <p className="mt-3 max-w-[58ch] text-white/85">
              Escribe precio y cantidad a mano. Solo la foto necesita internet.
            </p>
          </div>
          <a href={ENLACES.app} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-percha px-5 font-semibold text-tinta hover:bg-[#ffe27a] focus-visible:outline-percha">
            Probar el modo manual
          </a>
        </div>
      </div>
    </section>
  )
}
