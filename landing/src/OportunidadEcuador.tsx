import { dinero } from '../../src/lib/formato'
import { CANASTA, ENIGHUR } from './contextoEcuador'
import { Encabezado } from './Encabezado'

const enlace = 'inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 focus-visible:outline-percha'

/** El problema, con cifras oficiales del INEC. */
export function OportunidadEcuador() {
  return (
    <section aria-labelledby="problema" className="bg-tinta py-14 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado oscuro id="problema" titulo="La compra del mes se decide en la percha"
          bajada="La comida es el mayor gasto de los hogares, y la etiqueta no te dice cuál rinde más." />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <div className="etiqueta-percha self-start p-6 md:p-8">
            <p className="text-lg font-bold">Canasta Familiar Básica</p>
            <p className="precio mt-3 text-[clamp(4.5rem,13vw,9.5rem)]">{dinero(CANASTA.valor)}</p>
            <p className="mt-3 border-t-2 border-dashed border-tinta/40 pt-3 font-semibold">al mes, {CANASTA.periodo}. Fuente: INEC</p>
          </div>
          <dl className="divide-y divide-white/25 self-center border-y border-white/25">
            {[
              [ENIGHUR.alimentos, 'del gasto de los hogares se va en alimentos y bebidas.'],
              [ENIGHUR.tiendas, 'de los alimentos se compra en tiendas de barrio y micromercados.'],
            ].map(([cifra, texto]) => (
              <div key={cifra} className="grid grid-cols-[7.5rem_1fr] items-center gap-4 py-5 md:grid-cols-[10rem_1fr]">
                <dt className="precio text-5xl text-percha md:text-6xl">{cifra}</dt>
                <dd className="text-white/90">{texto}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-3 flex flex-col text-sm text-white/80 sm:flex-row sm:items-center sm:gap-x-6">
          <p>Fuentes del INEC:</p>
          <a className={enlace} href={CANASTA.fuente}>Canasta básica</a>
          <a className={enlace} href={ENIGHUR.fuente}>Encuesta de ingresos y gastos 2024-2025</a>
        </div>
      </div>
    </section>
  )
}
