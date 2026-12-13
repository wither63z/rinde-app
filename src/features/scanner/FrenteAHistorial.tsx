import History from 'lucide-react/icons/history'
import type { FrenteAHistorial as Frente } from '../../lib/evaluarDuelo'
import { costoUnitario } from '../../lib/formato'
import { UNIT_LABEL } from '../../lib/veredicto'

const fechaCorta = (iso: string) => new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })

/** Un solo producto leído: cómo está su precio por unidad frente a la última vez que lo guardaste. */
export function FrenteAHistorial({ frente }: { frente: Frente }) {
  const unidad = UNIT_LABEL[frente.actual.compra.unit]
  const cambio = Math.round(frente.cambioPercent)
  const color = cambio > 0 ? 'text-oferta' : cambio < 0 ? 'text-rinde' : 'text-tinta'
  const texto = cambio > 0 ? `Está ${cambio} % más caro` : cambio < 0 ? `Está ${-cambio} % más barato` : 'Cuesta lo mismo'
  return (
    <section aria-labelledby="frente-historial" className="panel-rinde space-y-1">
      <h3 id="frente-historial" className="flex items-center gap-2 text-sm font-semibold text-gris">
        <History aria-hidden="true" size={18} /> Frente a tu compra del {fechaCorta(frente.fecha)}
      </h3>
      <p className={`precio text-xl ${color}`}>{texto}</p>
      <p className="text-sm text-gris">
        Ahora <span className="precio text-tinta">{costoUnitario(frente.actual.costoUnitario)}</span> por {unidad}; antes{' '}
        <span className="precio text-tinta">{costoUnitario(frente.costoAnterior)}</span>.
      </p>
    </section>
  )
}
