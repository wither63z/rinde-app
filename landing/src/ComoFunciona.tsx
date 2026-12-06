const PASOS = [
  {
    n: '1',
    titulo: 'Escanea dos productos',
    texto: 'Una foto con los dos envases, o una foto de cada etiqueta de precio. También sirve la galería.',
  },
  {
    n: '2',
    titulo: 'La IA lee, la app calcula',
    texto:
      'Gemini lee precio, gramos, mililitros o lavadas. La división la hace la app, no la IA, así el resultado no depende de que el modelo sepa sumar.',
  },
  {
    n: '3',
    titulo: 'Compra el que rinde más',
    texto: 'Ves el costo real por unidad de cada uno y cuánto ahorras con el ganador. Si una etiqueta salió borrosa, corriges el dato a mano.',
  },
]

export function Encabezado({ numero, titulo, id }: { numero: string; titulo: string; id: string }) {
  return (
    <h2 id={id} className="flex items-baseline gap-4">
      <span className="precio text-5xl text-tinta/30 md:text-6xl">{numero}</span>
      <span className="titular text-4xl md:text-5xl">{titulo}</span>
    </h2>
  )
}

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="bg-niebla py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado numero="01" titulo="Cómo funciona" id="como-funciona" />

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
            <h3 className="titular text-3xl">Funciona sin internet</h3>
            <p className="mt-2 max-w-[60ch] text-white/85">
              Si se cae la red o la IA no responde, Rinde lo avisa y pasa a comparaciones guardadas y al
              ajuste manual. El cálculo corre en el teléfono, así que el veredicto sale igual. Útil en
              supermercados con mala señal y en presentaciones en vivo.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
