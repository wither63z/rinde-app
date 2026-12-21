import { useEffect, useRef, useState } from 'react'
import { AvatarRindi } from '../components/rindi/AvatarRindi'
import { AtajosRindi } from '../components/rindi/AtajosRindi'
import { ConsultaRindi } from '../components/rindi/ConsultaRindi'
import type { DestinoGuia, RespuestaGuia } from '../schemas/guia.schemas'
import { InvitacionRecorrido } from '../components/rindi/InvitacionRecorrido'
import { SaludoRindi } from '../components/rindi/SaludoRindi'
import { vibrar } from '../services/vibracion'
import { preguntarRindi } from '../services/guiaRindi'


/** Rindi: asistente de Rinde. Preguntas rápidas locales y consulta corta protegida en el Worker. */
export function RindiPage({ onIr, onRecorrido, preguntaInicial = '' }: { onIr: (d: DestinoGuia) => void; onRecorrido?: () => void; preguntaInicial?: string }) {
  const [ocupado, setOcupado] = useState(false)
  const [respuesta, setRespuesta] = useState<RespuestaGuia | null>(null)
  const [error, setError] = useState<string | null>(null)
  const control = useRef<AbortController | null>(null)
  const [feliz, setFeliz] = useState(false)
  // Tras cada respuesta, Rindi sonríe con los ojos cerrados unos segundos y vuelve a parpadear.
  const alegrar = () => setFeliz(true)
  useEffect(() => {
    if (!feliz) return
    const t = setTimeout(() => setFeliz(false), 2800)
    return () => clearTimeout(t)
  }, [feliz])

  async function preguntar(texto: string) {
    control.current?.abort()
    control.current = new AbortController()
    setOcupado(true)
    setError(null)
    setRespuesta(null)
    const r = await preguntarRindi(texto, control.current.signal)
    setOcupado(false)
    if (r.ok) { setRespuesta(r.datos); alegrar(); vibrar('exito') }
    else { setError(r.mensaje); vibrar('aviso') }
  }

  return (
    <div className="space-y-6">
      <header data-tour="rindi" className="flex items-start gap-3">
        <AvatarRindi feliz={feliz} pensando={ocupado} />
        <div>
          <h2 className="titular text-2xl">Rindi</h2>
          <SaludoRindi />
        </div>
      </header>
      {onRecorrido && <InvitacionRecorrido onEmpezar={onRecorrido} />}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <AtajosRindi onIr={onIr} onRespuesta={alegrar} />
        <ConsultaRindi key={preguntaInicial} inicial={preguntaInicial} onPreguntar={(t) => void preguntar(t)} onIr={onIr} ocupado={ocupado} respuesta={respuesta} error={error} />
      </div>
    </div>
  )
}
