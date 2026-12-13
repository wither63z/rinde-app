import { CompareDuelIllustration, FakeOfferAlertIllustration, SmartSavingsIllustration } from '../../src/components/illustrations'
import { Encabezado } from './ComoFunciona'

const FUNCIONES = [
  {
    Ilustracion: CompareDuelIllustration,
    titulo: 'Compara dos productos',
    texto: 'Te dice cuál cuesta menos por gramo, mililitro, unidad o lavada, y cuánto ahorras.',
  },
  {
    Ilustracion: FakeOfferAlertIllustration,
    titulo: 'Te avisa si trae menos que antes',
    texto:
      'Si el paquete ahora trae menos por el mismo precio, o la «oferta» en realidad sale más cara, Rinde te lo dice con palabras claras.',
  },
  {
    Ilustracion: SmartSavingsIllustration,
    titulo: 'Compara a mano',
    texto:
      '¿Etiqueta borrosa? Escribe el precio y la cantidad. Entiende kilos, libras, litros y promociones como 2x1.',
  },
]

/** Alertas de ejemplo: datos ficticios, solo para mostrar el formato del Radar. */
const ALERTAS = [
  { producto: 'Galletas surtidas', detalle: 'De 450 g a 400 g, mismo precio', tipo: 'Trae menos que antes' },
  { producto: 'Aceite 900 ml «oferta»', detalle: 'Más caro por ml que el envase de 1 L', tipo: 'Oferta engañosa' },
  { producto: 'Papel higiénico x12', detalle: 'Rollos más cortos: 30 m a 25 m', tipo: 'Trae menos que antes' },
]

export function Funciones() {
  return (
    <section aria-labelledby="funciones" className="py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado titulo="Lo que hace por ti" bajada="Todo pensado para decidir rápido, con el producto en la mano." id="funciones" />

        <div className="mt-12 grid gap-12 md:grid-cols-[1fr_minmax(0,26rem)] md:gap-16">
          <dl className="divide-y-2 divide-niebla">
            {FUNCIONES.map((f) => (
              <div key={f.titulo} className="flex items-start gap-5 py-6 first:pt-0">
                <f.Ilustracion size={96} className="shrink-0" />
                <div>
                  <dt className="text-2xl font-bold">{f.titulo}</dt>
                  <dd className="mt-2 max-w-[52ch] text-gris">{f.texto}</dd>
                </div>
              </div>
            ))}
          </dl>

          <aside aria-labelledby="radar-titulo" className="self-start rounded-sm bg-white p-6 shadow-[0_1px_0_#d5dbd7,0_12px_30px_-12px_rgba(19,35,63,.35)] [mask-image:linear-gradient(#000_96%,transparent)]">
            <h3 id="radar-titulo" className="titular text-3xl">Avisos de otros compradores</h3>
            <p className="mt-1 text-sm text-gris">
              Lo que otras personas reportaron. Alguien del equipo revisa cada aviso antes de publicarlo.
            </p>
            <ul className="mt-5 border-t-2 border-dashed border-tinta/30">
              {ALERTAS.map((a) => (
                <li key={a.producto} className="flex items-start justify-between gap-3 border-b-2 border-dashed border-tinta/30 py-3">
                  <div>
                    <p className="font-semibold">{a.producto}</p>
                    <p className="text-sm text-gris">{a.detalle}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-oferta">{a.tipo}</p>
                    <p className="flex items-center justify-end gap-1 text-xs font-semibold text-rinde">
                      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
                        <path d="M6.5 11.3 3.2 8l1.1-1.1 2.2 2.2 5.2-5.2 1.1 1.1z" />
                      </svg>
                      Verificada
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-gris">Ejemplos ficticios para mostrar el formato.</p>
          </aside>
        </div>
      </div>
    </section>
  )
}
