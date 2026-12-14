import ArrowRight from 'lucide-react/icons/arrow-right'
import type { DestinoGuia } from '../../schemas/guia.schemas'

export const NOMBRE_DESTINO: Record<DestinoGuia, string> = { escaner: 'Escáner', manual: 'Manual', radar: 'Radar', cuenta: 'Cuenta' }

/** Respuesta de Rindi con botón para ir directo a la sección. Solo props. */
export function RespuestaRindi({ texto, destino, origen, onIr }: {
  texto: string; destino: DestinoGuia | null; origen: 'local' | 'ia'; onIr: (d: DestinoGuia) => void
}) {
  return (
    <div className="space-y-3 rounded-xl border-l-[6px] border-l-rinde bg-niebla p-3" aria-live="polite">
      <p className="text-xs font-bold text-gris">{origen === 'ia' ? 'Rindi · respuesta con IA' : 'Rindi · respuesta rápida'}</p>
      <p>{texto}</p>
      {destino && (
        <button type="button" onClick={() => onIr(destino)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-tinta px-4 font-semibold text-white">
          Ir a {NOMBRE_DESTINO[destino]} <ArrowRight aria-hidden="true" size={18} />
        </button>
      )}
    </div>
  )
}
