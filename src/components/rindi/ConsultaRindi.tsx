import Send from 'lucide-react/icons/send'
import { useState } from 'react'
import { MAX_CONSULTA, type DestinoGuia, type RespuestaGuia } from '../../schemas/guia.schemas'
import { RespuestaRindi } from './RespuestaRindi'

/** Consulta corta (≤ 180) sobre Rinde o compras. La llamada la hace la página. Solo props. */
export function ConsultaRindi({ onPreguntar, onIr, ocupado, respuesta, error, inicial = '' }: {
  onPreguntar: (texto: string) => void; onIr: (d: DestinoGuia) => void; ocupado: boolean
  respuesta: RespuestaGuia | null; error: string | null; inicial?: string
}) {
  const [texto, setTexto] = useState(inicial)
  const restantes = MAX_CONSULTA - texto.length
  return (
    <section className="panel-rinde space-y-3" aria-labelledby="consulta-rindi">
      <h3 id="consulta-rindi" className="titular text-lg">Pregúntale a Rindi</h3>
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (texto.trim()) onPreguntar(texto) }}>
        <label className="block text-sm font-medium">Tu duda sobre Rinde o tus compras
          <textarea className="control-rinde min-h-24" maxLength={MAX_CONSULTA} value={texto} aria-describedby="consulta-cuenta"
            onChange={(e) => setTexto(e.target.value)} />
        </label>
        <div className="flex items-center justify-between gap-3">
          <p id="consulta-cuenta" className="text-sm text-gris">{restantes} caracteres disponibles</p>
          <button type="submit" disabled={ocupado || !texto.trim()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-percha px-4 font-semibold text-tinta disabled:opacity-50">
            <Send aria-hidden="true" size={18} /> {ocupado ? 'Pensando…' : 'Preguntar'}
          </button>
        </div>
      </form>
      <p className="text-sm text-gris">Preguntarle a Rindi usa tu límite de IA. Las comparaciones a mano y la búsqueda por código de barras no lo usan.</p>
      {error && <p role="alert" className="text-sm font-semibold text-oferta">{error}</p>}
      {respuesta && <RespuestaRindi texto={respuesta.respuesta} destino={respuesta.destino} origen="ia" onIr={onIr} />}
    </section>
  )
}
