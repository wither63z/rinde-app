import WifiOff from 'lucide-react/icons/wifi-off'
import { ENLACES } from './config'
import { Encabezado } from './Encabezado'

const PASOS = [
  { cifra: '10', unidad: 's', titulo: 'Toma una foto',
    texto: 'Los dos productos juntos o cada etiqueta por separado. También puedes elegirla de la galería.' },
  { cifra: '2', unidad: 's', titulo: 'Mira la cuenta',
    texto: 'Rinde lee precio y cantidad, tú revisas los datos y el cálculo se hace en tu teléfono.' },
  { cifra: '0', unidad: 'dudas', titulo: 'Llévate el que rinde más',
    texto: 'Ves el costo por la misma cantidad y cuánto ahorras al elegir uno u otro.' },
]

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="bg-niebla py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Cómo funciona" bajada="De la percha al veredicto en tres pasos, con una mano y sin sacar la calculadora." id="como-funciona" />

        <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-0">
          {PASOS.map((p) => (
            <li key={p.titulo} className="border-t-4 border-tinta pt-5 md:pr-10">
              <p className="flex items-baseline gap-2">
                <span className="precio text-[clamp(5rem,10vw,8rem)]">{p.cifra}</span>
                <span className="titular text-3xl md:text-4xl">{p.unidad}</span>
              </p>
              <h3 className="mt-3 text-2xl font-bold">{p.titulo}</h3>
              <p className="mt-2 max-w-[36ch] text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-gris">Tiempos aproximados. Leer la foto depende de tu conexión.</p>

        <div className="mt-12 grid gap-6 rounded-2xl bg-tinta p-6 text-white md:mt-16 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:p-10">
          <WifiOff aria-hidden="true" size={56} className="text-percha" />
          <div>
            <h3 className="titular text-3xl md:text-4xl">Funciona incluso sin señal en el supermercado</h3>
            <p className="mt-3 max-w-[58ch] text-white/85">
              Abre Rinde una vez con internet. Después, entra a Manual y escribe precio y cantidad: la cuenta se hace en tu teléfono.
              Solo la lectura de fotos necesita conexión.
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
