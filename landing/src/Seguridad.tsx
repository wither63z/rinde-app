import { EQUIPO } from './config'
import { Encabezado } from './Encabezado'
import { SolidezTecnica } from './SolidezTecnica'

/** Promesas alineadas con el código actual: la foto no se guarda (subirFotoEtiqueta sigue sin implementar). */
const GARANTIAS = [
  ['La foto no se guarda', 'Se envía a Gemini, de Google, para leer precio y cantidad. Rinde no la almacena en sus servidores.'],
  ['Tú tienes la última palabra', 'Si un número no se lee bien, Rinde no saca la cuenta y te pide que lo revises.'],
  ['Tus datos son tuyos', 'Sin cuenta, todo queda en tu teléfono. Con cuenta, solo tú ves tu historial y puedes exportarlo.'],
] as const

const INSTALAR = [
  'Descarga el archivo APK en tu teléfono.',
  'Ábrelo y permite instalar apps de esta fuente cuando Android lo pida.',
  'Abre Rinde y da permiso a la cámara.',
]

export function Seguridad() {
  return (
    <section aria-labelledby="seguridad" className="bg-niebla py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Confía en la cuenta y en quién la hace" bajada="Qué pasa con tus fotos, cómo está construida Rinde y quiénes responden por ella." id="seguridad" />

        <ul className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
          {GARANTIAS.map(([titulo, texto]) => (
            <li key={titulo} className="border-t-4 border-rinde pt-4">
              <h3 className="text-2xl leading-tight font-bold">{titulo}</h3>
              <p className="mt-2 text-gris">{texto}</p>
            </li>
          ))}
        </ul>

        <SolidezTecnica />

        <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-2 md:gap-16">
          <div>
            <h3 className="titular text-3xl md:text-4xl">El equipo</h3>
            <ul className="mt-6 space-y-5">
              {EQUIPO.map((p) => (
                <li key={p.nombre} className="flex items-center gap-4">
                  <span aria-hidden="true" className="etiqueta-percha precio grid size-16 shrink-0 place-items-center text-4xl">{p.nombre[0]}</span>
                  <div>
                    <p className="text-xl font-bold">{p.nombre}</p>
                    <p className="text-gris">{p.rol}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="titular text-3xl md:text-4xl">Instalar el APK en Android</h3>
            <ol className="mt-6 divide-y divide-[#76828f]/50 border-y border-[#76828f]/50">
              {INSTALAR.map((paso, i) => (
                <li key={paso} className="flex items-center gap-4 py-3.5">
                  <span aria-hidden="true" className="precio w-6 shrink-0 text-3xl">{i + 1}</span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
