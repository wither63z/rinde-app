import Check from 'lucide-react/icons/check'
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
      'Compara con el paquete anterior para ver si ahora pagas lo mismo por menos producto.',
  },
  {
    Ilustracion: SmartSavingsIllustration,
    titulo: 'Compara a mano',
    texto:
      'Elige la cantidad, por ejemplo 1 lb o 500 g. Si tienes descuento de afiliado, aplica el porcentaje al precio del cartel.',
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
    <section aria-labelledby="funciones" className="py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Encabezado titulo="Compara tamaños y ofertas" bajada="Revisa cuánto cuesta la misma cantidad en cada presentación." id="funciones" />

        <div className="mt-8 md:mt-12 grid gap-12 md:grid-cols-[1fr_minmax(0,26rem)] md:gap-16">
          <dl className="divide-y-2 divide-niebla">
            {FUNCIONES.map((f) => (
              <div key={f.titulo} className="flex items-start gap-3 sm:gap-5 py-6 first:pt-0">
                <f.Ilustracion size={96} className="size-16 shrink-0 sm:size-24" />
                <div>
                  <dt className="text-xl sm:text-2xl font-bold">{f.titulo}</dt>
                  <dd className="mt-2 max-w-[52ch] text-gris">{f.texto}</dd>
                </div>
              </div>
            ))}
          </dl>

          <aside aria-labelledby="radar-titulo" className="self-start rounded-sm bg-white p-6 shadow-[0_1px_0_#d5dbd7,0_12px_30px_-12px_rgba(19,35,63,.35)] [mask-image:linear-gradient(#000_96%,transparent)]">
            <h3 id="radar-titulo" className="titular text-3xl">Avisos de otros compradores</h3>
            <p className="mt-2 text-base leading-relaxed text-gris">
              Ejemplos ficticios de reportes del Radar.
            </p>
            <ul className="mt-5 border-t-2 border-dashed border-tinta/30">
              {ALERTAS.map((a) => (
                <li key={a.producto} className="flex flex-col sm:flex-row items-start justify-between gap-2 border-b-2 border-dashed border-tinta/30 py-3">
                  <div>
                    <p className="font-semibold">{a.producto}</p>
                    <p className="text-sm text-gris">{a.detalle}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-sm font-bold text-oferta">{a.tipo}</p>
                    <p className="flex items-center sm:justify-end gap-1 text-xs font-semibold text-rinde">
                      <Check aria-hidden="true" size={16} />
                      Verificada
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
