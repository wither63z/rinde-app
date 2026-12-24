import { FakeOfferAlertIllustration, SmartSavingsIllustration } from './illustrations'
import { useState } from 'react'
import { resumirPrecios } from '../lib/historialPrecios'
import { normalizeText } from '../lib/textoNormal'
import { UNIDAD_SINGULAR } from '../lib/etiquetas'
import { leerHistorialPrecios } from '../services/historialPreciosLocal'
import { agregarALista } from '../services/listaLocal'
import { costoUnitario, dinero } from '../lib/formato'
import { TIPO_ALERTA } from '../lib/etiquetas'
import { CATEGORY_LABEL } from './categoryLabels'
import type { Scan } from '../types/repositorio'
import type { ResumenRadar } from '../lib/radar'

const percent = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })

export function RadarSummary({ summary, hasAlerts, hasScans, scans, consulta }: {
  summary: ResumenRadar
  hasAlerts: boolean
  hasScans: boolean
  scans: readonly Scan[] | null
  consulta: string
}) {
  const [ahora] = useState(Date.now)
  const tieneSemana = scans?.some(s => {
    const fecha = Date.parse(s.created_at)
    return fecha >= ahora - 7 * 86_400_000 && fecha <= ahora
  })
  const { topSemana, conteoSemana, ranking } = summary
  return (
    <>
      {tieneSemana && (
        <section className="panel-rinde space-y-2" aria-labelledby="ahorro-semana">
          <h3 id="ahorro-semana" className="titular text-lg">Ahorro de los últimos 7 días</h3>
          <p className="precio text-2xl text-rinde">{dinero(summary.ahorroSemana)}</p>
          {summary.mejorAhorro && (
            <p className="text-sm text-tinta">Mayor ahorro: {summary.mejorAhorro.product_name} ({percent.format(summary.mejorAhorro.ahorroPercent)} %)</p>
          )}
        </section>
      )}
      <PreciosRecordados consulta={consulta} />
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

export function PreciosRecordados({ consulta }: { consulta: string }) {
  const [productos] = useState(leerHistorialPrecios)
  const [aviso, setAviso] = useState('')
  const filtro = normalizeText(consulta)
  const visibles = productos.filter(p => p.nombreNormalizado.includes(filtro))
  if (!productos.length) return null

  return (
    <section className="panel-rinde space-y-3" aria-labelledby="precios-recordados">
      <h3 id="precios-recordados" className="titular text-lg">Precios recordados</h3>
      {visibles.length === 0 && <p className="text-sm text-gris">No tienes precios guardados para esta búsqueda.</p>}
      <ul className="divide-y divide-borde">
        {visibles.map(p => {
          const ultimo = p.puntos.at(-1)
          const resumen = resumirPrecios(p.puntos)
          if (!ultimo || !resumen) return null
          const unidad = UNIDAD_SINGULAR[p.unidad]
          return (
            <li className="space-y-2 py-3" key={`${p.unidad}:${p.nombreNormalizado}`}>
              <p className="break-words font-semibold">{p.nombre}</p>
              <dl className="grid grid-cols-3 gap-2 text-sm text-gris">
                {([['Mínimo', resumen.minimo], ['Promedio', resumen.promedio], ['Último', ultimo.precioUnitario]] as const).map(([label, valor]) => (
                  <div key={label}><dt>{label}</dt><dd className="precio break-words text-tinta">{costoUnitario(valor)}</dd></div>
                ))}
              </dl>
              <p className="text-sm text-gris">Precios por {unidad}</p>
              <button type="button" className="min-h-11 rounded-xl border border-borde-control px-3 font-semibold" onClick={() => {
                const r = agregarALista({ nombre: p.nombre, precio: ultimo.precio, ahorro: 0, ciudad: ultimo.ciudad })
                setAviso(r.ok ? `Agregaste ${p.nombre} a tu lista.` : r.mensaje)
              }}>Agregar a mi lista</button>
            </li>
          )
        })}
      </ul>
      <p role="status" className="text-sm text-tinta empty:hidden">{aviso}</p>
    </section>
  )
}
