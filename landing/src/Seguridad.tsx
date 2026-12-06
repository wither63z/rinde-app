import { Encabezado } from './ComoFunciona'
import { EQUIPO } from './config'

const GARANTIAS = [
  {
    titulo: 'Números revisados antes de calcular',
    texto:
      'Lo que lee la IA pasa por un esquema Zod: si falta el precio o llega texto donde va un número, no se calcula nada y te pedimos corregirlo.',
  },
  {
    titulo: 'Cuentas y permisos en la base de datos',
    texto:
      'Supabase guarda tus comparaciones con reglas RLS: solo tú ves tu historial y solo los inspectores pueden verificar alertas.',
  },
  {
    titulo: 'Fotos privadas',
    texto: 'Las fotos de etiquetas se guardan en un espacio privado, dentro de una carpeta que solo tu cuenta puede abrir.',
  },
]

const INSTALAR = [
  'Descarga el archivo APK en tu teléfono Android.',
  'Ábrelo y permite instalar apps de esta fuente cuando Android lo pida.',
  'Abre Rinde y da permiso a la cámara para escanear.',
]

export function Seguridad() {
  return (
    <section aria-labelledby="seguridad" className="bg-niebla py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado numero="03" titulo="Seguridad y equipo" id="seguridad" />

        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {GARANTIAS.map((g) => (
            <li key={g.titulo}>
              <h3 className="text-xl font-bold">{g.titulo}</h3>
              <p className="mt-2 text-gris">{g.texto}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-12 md:grid-cols-2">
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
            <h3 className="titular text-3xl">Instalar el APK</h3>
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
