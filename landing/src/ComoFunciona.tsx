const PASOS = [
  {
    n: '1',
    titulo: 'Toma una foto',
    texto: 'De los dos productos juntos o de cada etiqueta de precio. También puedes elegir una foto que ya tengas.',
  },
  {
    n: '2',
    titulo: 'Rinde lee la etiqueta y hace la cuenta',
    texto:
      'Lee el precio y cuánto trae cada uno: gramos, mililitros o lavadas. La cuenta la hace la app con una calculadora, no la adivina.',
  },
  {
    n: '3',
    titulo: 'Llévate el que rinde más',
    texto: 'Ves cuánto pagas de verdad por cada gramo o lavada y cuánto ahorras. Si la foto salió borrosa, corriges el dato a mano.',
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
    <section aria-labelledby="como-funciona" className="bg-niebla py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado titulo="Cómo funciona" bajada="Tres pasos en el pasillo, en menos de un minuto." id="como-funciona" />

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {PASOS.map((p) => (
            <li key={p.n} className="border-t-4 border-tinta pt-5">
              <p aria-hidden="true" className="precio text-6xl text-rinde">{p.n}</p>
              <h3 className="mt-3 text-xl font-bold">{p.titulo}</h3>
              <p className="mt-2 max-w-[34ch] text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-6 rounded-2xl bg-tinta p-8 text-white md:grid-cols-[auto_1fr] md:items-center md:p-10">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="size-14 text-percha" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M6 18a26 26 0 0 1 36 0M12 25a17 17 0 0 1 24 0M18 32a8 8 0 0 1 12 0" />
            <path d="M6 6l36 36" />
          </svg>
          <div>
            <h3 className="titular text-3xl">Sirve aunque no haya señal</h3>
            <p className="mt-2 max-w-[60ch] text-white/85">
              Sin internet no se pueden leer fotos, pero puedes escribir el precio y la cantidad a mano y
              Rinde hace la cuenta en tu teléfono. El resultado es el mismo.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
