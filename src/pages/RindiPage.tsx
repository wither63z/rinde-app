import BotMessageSquare from 'lucide-react/icons/bot-message-square'
import { useRef, useState } from 'react'
import { AtajosRindi } from '../components/rindi/AtajosRindi'
import { ConsultaRindi } from '../components/rindi/ConsultaRindi'
import type { DestinoGuia, RespuestaGuia } from '../schemas/guia.schemas'
import { preguntarRindi } from '../services/guiaRindi'

/** Rindi: asistente de Rinde. Preguntas rápidas locales y consulta corta protegida en el Worker. */
export function RindiPage({ onIr }: { onIr: (d: DestinoGuia) => void }) {
  const [ocupado, setOcupado] = useState(false)
  const [respuesta, setRespuesta] = useState<RespuestaGuia | null>(null)
  const [error, setError] = useState<string | null>(null)
  const control = useRef<AbortController | null>(null)

  async function preguntar(texto: string) {
    control.current?.abort()
    control.current = new AbortController()
    setOcupado(true)
    setError(null)
    setRespuesta(null)
    const r = await preguntarRindi(texto, control.current.signal)
    setOcupado(false)
    if (r.ok) setRespuesta(r.datos)
    else setError(r.mensaje)
  }

  return (
    <div className="space-y-5">
      <header className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-percha text-tinta"><BotMessageSquare size={26} /></span>
        <div>
          <h2 className="titular text-2xl">Rindi</h2>
          <p className="text-gris">Te ayuda a moverte por la app y a entender ofertas, IVA y unidades en Ecuador.</p>
        </div>
      </header>
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <AtajosRindi onIr={onIr} />
        <ConsultaRindi onPreguntar={(t) => void preguntar(t)} onIr={onIr} ocupado={ocupado} respuesta={respuesta} error={error} />
      </div>
    </div>
  )
}
