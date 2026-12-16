import Clock from 'lucide-react/icons/clock'
import ExternalLink from 'lucide-react/icons/external-link'
import Newspaper from 'lucide-react/icons/newspaper'
import Sparkles from 'lucide-react/icons/sparkles'
import { TIPO_ALERTA } from '../../lib/etiquetas'
import { AVISO_VENCIDO, frescura } from '../../lib/frescuraPrecio'
import type { Boletin, NotaBoletin } from '../../schemas/boletin.schemas'
import type { PriceAlert } from '../../types/repositorio'

const TONO = { oferta_real: 'text-rinde', oferta_falsa: 'text-oferta', cobro_irregular: 'text-oferta', reduflacion: 'text-aviso' } as const
/** «2026-03-10» → «10 mar 2026» (sin depender de la zona horaria). */
const fechaCorta = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const TEMA = { precios: 'Precios', ahorro: 'Ahorro', consumo: 'Consumo responsable' } as const

/** Reporte comunitario con su tipo (texto + color) y, si corresponde, el botón de inspector. */
export function TarjetaAlerta({ alerta, moderar, ocupado, onVerificar }: {
  alerta: PriceAlert; moderar: boolean; ocupado: string | null; onVerificar: (id: string) => void
}) {
  const f = frescura(alerta.verified_at ?? alerta.created_at)
  return (
    <article className={`panel-rinde ${f.vencido ? 'bg-niebla' : ''}`}>
      <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase">
        <span className={f.vencido ? 'text-gris' : TONO[alerta.alert_type]}>{TIPO_ALERTA[alerta.alert_type]}{alerta.status === 'pendiente' ? ' · Pendiente' : ''}</span>
        <span className="font-semibold normal-case text-gris">{f.texto}</span>
      </p>
      {f.vencido && <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-aviso"><Clock aria-hidden="true" size={14} /> {AVISO_VENCIDO}</p>}
      <h4 className="mt-1 font-semibold">{alerta.product_name}</h4>
      {alerta.store_name && <p className="text-sm text-gris">{alerta.store_name}</p>}
      <p className="mt-1">{alerta.description}</p>
      {moderar && alerta.status === 'pendiente' && (
        <button type="button" className="mt-2 min-h-11 font-semibold underline" disabled={ocupado !== null} onClick={() => onVerificar(alerta.id)}>
          {ocupado === alerta.id ? 'Verificando…' : 'Verificar reporte'}
        </button>
      )}
    </article>
  )
}

/** Nota del boletín: titular RSS del medio o noticia resumida por la IA (ambos con medio, fecha y enlace), o consejo local sin conexión. */
export function TarjetaBoletin({ nota, origen }: { nota: NotaBoletin; origen: Boletin['origen'] }) {
  return (
    <article className="panel-rinde border-l-[6px] border-l-percha">
      <p className="flex items-center gap-2 text-xs font-bold">
        {origen === 'rss' && <span className="inline-flex items-center gap-1 rounded-md bg-tinta px-1.5 py-0.5 text-white"><Newspaper aria-hidden="true" size={12} /> Noticia con fuente</span>}
        {origen === 'ia' && <span className="inline-flex items-center gap-1 rounded-md bg-tinta px-1.5 py-0.5 text-white"><Sparkles aria-hidden="true" size={12} /> Resumen IA</span>}
        {origen === 'local' && <span className="rounded-md bg-niebla px-1.5 py-0.5 text-gris">Consejo</span>}
        <span className="text-gris">{TEMA[nota.tema]}</span>
      </p>
      <h4 className="mt-1 font-semibold">{nota.titulo}</h4>
      <p className="mt-1 text-sm">{nota.resumen}</p>
      {nota.fuente && (
        <p className="mt-2 text-sm text-gris">
          <a href={nota.fuente.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-tinta underline">
            {nota.fuente.nombre} <ExternalLink aria-hidden="true" size={14} /><span className="sr-only">(abre en otra pestaña)</span>
          </a>
          {nota.fecha && <> · {fechaCorta(nota.fecha)}</>}
        </p>
      )}
    </article>
  )
}
