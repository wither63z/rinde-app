import SendHorizontal from 'lucide-react/icons/send-horizontal'
import { AvatarRindi } from '../../../src/components/rindi/AvatarRindi'
import { AYUDA_RINDE } from '../../../src/data/ayudaRinde'
import { MarcoTelefono } from './MarcoTelefono'

/** Pregunta y respuesta reales de las preguntas rápidas de Rindi. */
const DUDA = AYUDA_RINDE.find((a) => a.id === 'iva')

export function VistaRindi() {
  if (!DUDA) return null
  return (
    <MarcoTelefono titulo="Rindi" descripcion={`Ejemplo de conversación. Pregunta: ${DUDA.pregunta} Respuesta de Rindi: ${DUDA.respuesta}`}>
      <p className="ml-10 rounded-2xl rounded-br-sm bg-tinta p-3 text-white">{DUDA.pregunta}</p>
      <div className="flex items-start gap-2">
        <AvatarRindi feliz tamano={44} />
        <p className="flex-1 rounded-2xl rounded-tl-sm bg-white p-3 text-sm leading-relaxed">{DUDA.respuesta}</p>
      </div>
      <p className="flex min-h-12 items-center justify-between rounded-xl border border-[#76828f] bg-white pr-2 pl-3 text-gris">
        Escribe tu duda <span className="grid size-9 place-items-center rounded-lg bg-tinta text-white"><SendHorizontal className="size-5" /></span>
      </p>
    </MarcoTelefono>
  )
}
