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
          <h3 className="font-semibold" id="radar-weekly">Top de la semana</h3>
          <p className="text-sm text-slate-600">
            Últimos 7 días · Ofertas engañosas: {conteoSemana.oferta_falsa} · Reduflación: {conteoSemana.reduflacion}
          </p>
          {topSemana.length === 0 ? <p>No se verificaron alertas esta semana.</p> : (
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {topSemana.map((alert) => (
                <li className="p-3" key={alert.id}>
                  <p className="font-medium">{alert.product_name}</p>
                  <p className="text-sm text-slate-600">
                    {alert.alert_type === 'reduflacion' ? 'Reduflación' : 'Oferta engañosa'} · {alert.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {hasScans && (
        <section className="space-y-2" aria-labelledby="radar-ranking">
          <h3 className="font-semibold" id="radar-ranking">Ranking de ahorro por categoría</h3>
          {ranking.length === 0 ? <p>Guarda una comparación para ver tu ranking.</p> : (
            <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {ranking.map((row) => (
                <li key={row.category} className="flex items-start justify-between gap-3 p-3">
                  <div>
                    <p className="font-medium capitalize">{row.category.replaceAll('_', ' ')}</p>
                    <p className="text-sm text-slate-600">
                      {row.comparaciones} {row.comparaciones === 1 ? 'comparación' : 'comparaciones'}
                    </p>
                  </div>
                  <p className="text-right text-sm text-rinde-win">{percent.format(row.ahorroPromedio)} % promedio</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </>
  )
}
