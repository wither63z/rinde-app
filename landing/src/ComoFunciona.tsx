import WifiOff from 'lucide-react/icons/wifi-off'

const PASOS = [
  {
    n: '1',
    titulo: 'Fotografía las etiquetas',
    texto: 'Fotografía los dos productos juntos o cada etiqueta por separado. También puedes usar la galería.',
  },
  {
    n: '2',
    titulo: 'Revisa el precio y la cantidad',
    texto:
      'La IA lee las etiquetas. Si una cifra se ve borrosa, corrígela a mano antes de guardar.',
  },
  {
    n: '3',
    titulo: 'Llévate el que rinde más',
    texto: 'Mira el precio por la misma cantidad y cuánto ahorras al elegir uno u otro.',
  },
]

/** Título de sección con una línea que explica para qué sirve (sin números decorativos). */
export function Encabezado({ titulo, bajada, id }: { titulo: string; bajada: string; id: string }) {
  return (
    <div className="max-w-[40rem]">
      <h2 id={id} className="titular text-4xl text-balance md:text-5xl">{titulo}</h2>
      <p className="mt-3 text-lg text-gris">{bajada}</p>
    </div>
  )
}

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="bg-niebla py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado titulo="Cómo funciona" bajada="Compara dos presentaciones desde la percha." id="como-funciona" />

        <ol className="mt-8 md:mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          {PASOS.map((p) => (
            <li key={p.n} className="border-t border-borde pt-4">
              <p aria-hidden="true" className="precio text-4xl text-tinta">{p.n}</p>
              <h3 className="mt-3 text-xl font-bold">{p.titulo}</h3>
              <p className="mt-2 max-w-[34ch] leading-relaxed text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-4 rounded-2xl bg-tinta p-5 text-white md:grid-cols-[auto_1fr] md:items-center md:p-10">
          <WifiOff aria-hidden="true" size={40} className="text-percha" />
          <div>
            <h3 className="titular text-3xl">Sirve aunque no haya señal</h3>
            <p className="mt-2 max-w-[60ch] text-white/85">
              Sin internet, escribe los precios y las cantidades a mano. Para leer fotos necesitas conexión.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
