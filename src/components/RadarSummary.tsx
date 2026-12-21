import { FakeOfferAlertIllustration, SmartSavingsIllustration } from './illustrations'
import { TIPO_ALERTA } from '../lib/etiquetas'
import { CATEGORY_LABEL } from './categoryLabels'
import type { ResumenRadar } from '../lib/radar'

const percent = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })

export function RadarSummary({ summary, hasAlerts, hasScans }: {
  summary: ResumenRadar
  hasAlerts: boolean
  hasScans: boolean
}) {
  const { topSemana, conteoSemana, ranking } = summary
  return (
    <>
      {hasAlerts && (
        <section className="space-y-2" aria-labelledby="radar-weekly">
          <h3 className="titular text-lg" id="radar-weekly">Top de la semana</h3>
          <dl className="grid grid-cols-3 gap-2 text-sm text-gris" aria-label="Avisos de los últimos 7 días">
            <div className="grid grid-rows-[1fr_auto]"><dt>Engaños y cobros</dt><dd className="precio text-2xl text-tinta">{conteoSemana.oferta_falsa + conteoSemana.cobro_irregular}</dd></div>
            <div className="grid grid-rows-[1fr_auto]"><dt>Traen menos</dt><dd className="precio text-2xl text-tinta">{conteoSemana.reduflacion}</dd></div>
            <div className="grid grid-rows-[1fr_auto]"><dt>Ofertas reales</dt><dd className="precio text-2xl text-tinta">{conteoSemana.oferta_real}</dd></div>
          </dl>
          {topSemana.length === 0 ? (
            <div className="panel-rinde flex items-center gap-4"><FakeOfferAlertIllustration size={88} className="shrink-0" /><p className="text-gris">No se verificaron alertas esta semana.</p></div>
          ) : (
            <ul className="divide-y divide-borde rounded-2xl border border-borde bg-white">
              {topSemana.map((alert) => (
                <li className="p-3" key={alert.id}>
                  <p className="font-medium">{alert.product_name}</p>
                  <p className="text-sm text-gris">
                    {TIPO_ALERTA[alert.alert_type]}. {alert.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {hasScans && (
        <section className="space-y-2" aria-labelledby="radar-ranking">
          <h3 className="titular text-lg" id="radar-ranking">Ranking de ahorro por categoría</h3>
          {ranking.length === 0 ? (
            <div className="panel-rinde flex items-center gap-4"><SmartSavingsIllustration size={88} className="shrink-0" /><p className="text-gris">Guarda una comparación para ver tu ranking.</p></div>
          ) : (
            <ol className="divide-y divide-borde rounded-2xl border border-borde bg-white">
              {ranking.map((row) => (
                <li key={row.category} className="flex items-start justify-between gap-3 p-3">
                  <div>
                    <p className="font-medium capitalize">{CATEGORY_LABEL[row.category]}</p>
                    <p className="text-sm text-gris">
                      {row.comparaciones} {row.comparaciones === 1 ? 'comparación' : 'comparaciones'}
                    </p>
                  </div>
                  <p className="precio text-right text-sm text-rinde">{percent.format(row.ahorroPromedio)} % promedio</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </>
  )
}
