import { dinero } from '../../src/lib/formato'
import { CANASTA, ENIGHUR, TRAMPAS } from './contextoEcuador'
import { Encabezado } from './Encabezado'

const DIFERENCIAS = [
  ['La IA solo lee', 'Gemini extrae precio y cantidad de la etiqueta. No decide qué conviene.'],
  ['La cuenta es exacta', 'Una calculadora con reglas fijas da siempre el mismo resultado con los mismos datos.'],
  ['Sirve sin señal', 'Manual, la lista y los precios guardados funcionan sin internet.'],
  ['La comunidad se verifica', 'Un inspector revisa cada reporte antes de darle el sello de verificado.'],
] as const

const enlace = 'inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 focus-visible:outline-percha'

/** El problema con cifras oficiales y por qué Rinde lo resuelve de otra manera. */
export function OportunidadEcuador() {
  return (
    <section aria-labelledby="problema" className="bg-tinta py-14 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado oscuro id="problema" titulo="La compra del mes se decide en la percha"
          bajada="La comida es el mayor gasto de los hogares en Ecuador. Y la etiqueta rara vez te dice cuál rinde más." />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <div className="etiqueta-percha self-start p-6 md:p-8">
            <p className="text-lg font-bold">Canasta Familiar Básica</p>
            <p className="precio mt-3 text-[clamp(4.5rem,13vw,9.5rem)]">{dinero(CANASTA.valor)}</p>
            <p className="mt-3 border-t-2 border-dashed border-tinta/40 pt-3 font-semibold">al mes, {CANASTA.periodo}. Fuente: INEC</p>
          </div>
          <dl className="divide-y divide-white/25 self-center border-y border-white/25">
            {[
              [ENIGHUR.alimentos, 'del gasto de consumo de los hogares se va en alimentos y bebidas. Es el rubro más grande.'],
              [ENIGHUR.tiendas, 'de las compras de alimentos se hace en tiendas de barrio y micromercados.'],
              [ENIGHUR.mercados, 'se hace en mercados. Cada local pone su precio y su tamaño.'],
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

        <h3 className="titular mt-14 text-3xl md:mt-20 md:text-4xl">Tres maneras de pagar más sin notarlo</h3>
        <ul className="mt-6 divide-y divide-white/25 border-y border-white/25">
          {TRAMPAS.map((t) => (
            <li key={t.titulo} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]">
              <p className="text-xl font-bold">{t.titulo}</p>
              <p className="col-start-1 text-white/85 md:col-start-auto">{t.texto}</p>
              <p className="precio col-start-2 row-span-2 row-start-1 text-4xl text-percha md:col-start-3 md:row-span-1 md:text-5xl">{t.recargo}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-white/80">Ejemplos inventados. El porcentaje es lo que pagas de más por la misma cantidad.</p>

        <h3 className="titular mt-14 text-3xl md:mt-20 md:text-4xl">Por qué Rinde es distinta</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {DIFERENCIAS.map(([titulo, texto]) => (
            <div key={titulo}>
              <dt className="text-lg font-bold">{titulo}</dt>
              <dd className="mt-1 text-white/85">{texto}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
