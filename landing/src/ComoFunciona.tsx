import WifiOff from 'lucide-react/icons/wifi-off'
import { ENLACES } from './config'
import { Encabezado } from './Encabezado'
import { Recorrido } from './pasos/Recorrido'

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="bg-white py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Cómo funciona" id="como-funciona" />

        <Recorrido />

        <div data-aparece="" className="mt-12 grid gap-6 rounded-2xl bg-cielo p-6 md:mt-16 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:p-10">
          <WifiOff aria-hidden="true" size={56} className="text-principal" />
          <div>
            <h3 className="titular text-3xl md:text-4xl">¿Sin señal? Compara igual</h3>
            <p className="mt-3 max-w-[58ch]">
              Escribe precio y cantidad a mano. Solo la foto necesita internet.
            </p>
          </div>
          <a href={ENLACES.app} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-principal px-5 font-semibold text-white hover:bg-tinta">
            Probar el modo manual
          </a>
        </div>
      </div>
    </section>
  )
}
