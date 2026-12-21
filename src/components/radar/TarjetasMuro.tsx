import BadgeCheck from 'lucide-react/icons/badge-check'
import Clock from 'lucide-react/icons/clock'
import MapPin from 'lucide-react/icons/map-pin'
import Newspaper from 'lucide-react/icons/newspaper'
import PackageMinus from 'lucide-react/icons/package-minus'
import ReceiptText from 'lucide-react/icons/receipt-text'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import Users from 'lucide-react/icons/users'
import ExternalLink from 'lucide-react/icons/external-link'
import { TIPO_ALERTA } from '../../lib/etiquetas'
import { AVISO_VENCIDO, frescura } from '../../lib/frescuraPrecio'
import type { Boletin, NotaBoletin } from '../../schemas/boletin.schemas'
import type { PriceAlert } from '../../types/repositorio'
import { AccionesAlerta } from './AccionesAlerta'

/** Cada tipo de alerta: color + icono + texto (nunca solo color). */
const TIPO = {
  oferta_real: { Icono: BadgeCheck, clase: 'text-rinde' },
  oferta_falsa: { Icono: TriangleAlert, clase: 'text-oferta' },
  cobro_irregular: { Icono: ReceiptText, clase: 'text-oferta' },
  reduflacion: { Icono: PackageMinus, clase: 'text-aviso' },
} as const
/** «2026-03-10» → «10 mar 2026» (sin depender de la zona horaria). */
const fechaCorta = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const TEMA = { precios: 'Precios', ahorro: 'Ahorro', consumo: 'Consumo responsable' } as const

/**
 * Reporte comunitario, legible al recorrer la lista: qué producto, qué se encontró, dónde y cuándo.
 * El origen («Reporte de la comunidad») lo distingue del boletín con fuentes.
 */
export function TarjetaAlerta({ alerta, nueva = false, moderar, ocupado, onVerificar, confirmaciones = 1, onDescartar, onCompartir }: {
  alerta: PriceAlert; nueva?: boolean; moderar: boolean; ocupado: string | null; onVerificar: (id: string) => void
  confirmaciones?: number; onDescartar?: (id: string) => void; onCompartir?: (alerta: PriceAlert) => void
}) {
  // La antigüedad cuenta desde que se vio el precio; verificarlo hoy no lo vuelve reciente.
  const f = frescura(alerta.created_at)
  const { Icono, clase } = TIPO[alerta.alert_type]
  return (
    <article className={`py-4 ${f.vencido ? 'bg-niebla' : ''}`}>
      <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-gris">{nueva && <span className="rounded-md bg-tinta px-1.5 py-0.5 text-white">Nuevo</span>}<Users aria-hidden="true" size={14} /> Reporte de la comunidad{alerta.status === 'pendiente' ? ' · sin verificar' : ''}</p>
      <h4 className="mt-1 text-lg font-semibold">{alerta.product_name}</h4>
      <p className={`mt-1 inline-flex items-center gap-1.5 rounded-lg border border-current px-2 py-1 text-sm font-bold ${f.vencido ? 'text-gris' : clase}`}>
        <Icono aria-hidden="true" size={16} /> {TIPO_ALERTA[alerta.alert_type]}
      </p>
      <p className="mt-2">{alerta.description}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gris">
        {alerta.store_name && <span className="inline-flex items-center gap-1"><MapPin aria-hidden="true" size={14} /> {alerta.store_name}</span>}
        <span className="inline-flex items-center gap-1"><Clock aria-hidden="true" size={14} /> {f.texto}</span>
      </p>
      {confirmaciones > 1 && <p className="mt-1 text-sm font-semibold text-rinde">Confirmado por {confirmaciones} personas</p>}
      {f.vencido && <p className="mt-1 text-sm font-semibold text-aviso">{AVISO_VENCIDO}</p>}
      <AccionesAlerta alerta={alerta} onDescartar={onDescartar} onCompartir={onCompartir} />
      {moderar && alerta.status === 'pendiente' && f.vencido && <p className="mt-2 text-sm text-gris">Vencido: ya no se puede verificar.</p>}
      {moderar && alerta.status === 'pendiente' && !f.vencido && (
        <button type="button" aria-label={`Verificar reporte de ${alerta.product_name}`} className="mt-2 min-h-11 font-semibold underline" disabled={ocupado !== null} onClick={() => onVerificar(alerta.id)}>
          {ocupado === alerta.id ? 'Verificando…' : 'Verificar reporte'}
        </button>
      )}
    </article>
  )
}

/** Nota del boletín: titular RSS del medio o noticia resumida por la IA (ambos con medio, fecha y enlace), o consejo local sin conexión. */
export function TarjetaBoletin({ nota, origen }: { nota: NotaBoletin; origen: Boletin['origen'] }) {
  return (
    <article className="py-4">
      <p className="flex items-center gap-2 text-xs font-bold">
        {origen === 'rss' && <span className="inline-flex items-center gap-1 rounded-md bg-tinta px-1.5 py-0.5 text-white"><Newspaper aria-hidden="true" size={12} /> Noticia con fuente</span>}
        {origen === 'ia' && <span className="inline-flex items-center gap-1 rounded-md bg-tinta px-1.5 py-0.5 text-white"><Newspaper aria-hidden="true" size={12} /> Resumen IA</span>}
        {origen === 'local' && <span className="rounded-md bg-niebla px-1.5 py-0.5 text-gris">Consejo</span>}
        <span className="text-gris">{TEMA[nota.tema]}</span>
      </p>
      <h4 className="mt-1 font-semibold">{nota.titulo}</h4>
      <p className="mt-1 text-sm">{nota.resumen}</p>
      {nota.fuente && (
        <p className="mt-2 text-sm text-gris">
          <a aria-label={`${nota.fuente.nombre}: ${nota.titulo} (abre en otra pestaña)`} href={nota.fuente.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-tinta underline">
            {nota.fuente.nombre} <ExternalLink aria-hidden="true" size={14} /><span className="sr-only">(abre en otra pestaña)</span>
          </a>
          {nota.fecha && <> · {fechaCorta(nota.fecha)}</>}
        </p>
      )}
    </article>
  )
}
