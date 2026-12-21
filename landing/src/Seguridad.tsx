import { Encabezado } from './ComoFunciona'
import { EQUIPO } from './config'

/** Promesas alineadas con el código actual: la foto no se guarda (subirFotoEtiqueta sigue sin implementar). */
const GARANTIAS = [
  {
    titulo: 'Lectura de etiquetas',
    texto:
      'Rinde envía la foto a Gemini, de Google, para leer el precio y la cantidad.',
  },
  {
    titulo: 'Datos por revisar',
    texto:
      'Si falta el precio o un número no tiene sentido, Rinde no hace la cuenta y te pide que revises el dato.',
  },
  {
    titulo: 'Historial de compras',
    texto:
      'Con tu sesión abierta, elige qué comparaciones guardar en tu cuenta. Puedes descargar el historial en CSV.',
  },
]

const INSTALAR = [
  'Descarga la app (archivo APK) en tu teléfono Android.',
  'Ábrelo y permite instalar apps de esta fuente cuando Android lo pida.',
  'Abre Rinde y da permiso a la cámara para escanear.',
]

export function Seguridad() {
  return (
    <section aria-labelledby="seguridad" className="bg-niebla py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado titulo="Tu privacidad" bajada="Cómo se leen las etiquetas y dónde quedan tus comparaciones." id="seguridad" />

        <ul className="mt-8 md:mt-12 grid gap-8 md:grid-cols-3">
          {GARANTIAS.map((g) => (
            <li key={g.titulo}>
              <h3 className="text-xl leading-snug font-bold">{g.titulo}</h3>
              <p className="mt-2 leading-relaxed text-gris">{g.texto}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 border-t border-borde pt-8 grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="titular text-3xl">Equipo</h3>
            <ul className="mt-5 space-y-4">
              {EQUIPO.map((p) => (
                <li key={p.nombre} className="flex items-center gap-4">
                  <span aria-hidden="true" className="precio grid size-12 shrink-0 place-items-center rounded-md bg-percha text-2xl">
                    {p.nombre[0]}
                  </span>
                  <div>
                    <p className="font-bold">{p.nombre}</p>
                    <p className="text-sm text-gris">{p.rol}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="titular text-3xl">Instalar en Android</h3>
            <ol className="mt-5 space-y-3">
              {INSTALAR.map((paso, i) => (
                <li key={paso} className="flex gap-4">
                  <span aria-hidden="true" className="precio w-6 shrink-0 text-3xl text-rinde">{i + 1}</span>
                  <span className="pt-1">{paso}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
