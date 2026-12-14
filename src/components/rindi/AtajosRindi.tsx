import Search from 'lucide-react/icons/search'
import { useState } from 'react'
import { AYUDA_RINDE, type Ayuda } from '../../data/ayudaRinde'
import { buscarAyuda } from '../../lib/buscarAyuda'
import type { DestinoGuia } from '../../schemas/guia.schemas'
import { RespuestaRindi } from './RespuestaRindi'

/** Preguntas rápidas: buscador por palabras y respuestas al instante, sin red ni cupo de IA. */
export function AtajosRindi({ onIr, onRespuesta }: { onIr: (d: DestinoGuia) => void; onRespuesta?: () => void }) {
  const [busqueda, setBusqueda] = useState('')
  const [elegida, setElegida] = useState<Ayuda | null>(null)
  const resultados = buscarAyuda(busqueda, AYUDA_RINDE)
  return (
    <section className="panel-rinde space-y-3" aria-labelledby="atajos-rindi">
      <h3 id="atajos-rindi" className="titular text-lg">Preguntas rápidas</h3>
      <label className="block text-sm font-medium">
        <span className="flex items-center gap-1"><Search aria-hidden="true" size={16} /> Buscar por palabra (IVA, libras, 2x1…)</span>
        <input type="search" className="control-rinde" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </label>
      <ul className="flex flex-wrap gap-2">
        {resultados.map((a) => (
          <li key={a.id}>
            <button type="button" aria-pressed={elegida?.id === a.id} onClick={() => { setElegida(a); onRespuesta?.() }}
              className={`min-h-11 rounded-full border px-3 text-left text-sm font-semibold ${elegida?.id === a.id ? 'border-tinta bg-tinta text-white' : 'border-borde-control bg-white'}`}>
              {a.pregunta}
            </button>
          </li>
        ))}
      </ul>
      {resultados.length === 0 && <p className="text-sm text-gris">No hay una pregunta rápida con esas palabras. Prueba la consulta corta de abajo.</p>}
      {elegida && <RespuestaRindi texto={elegida.respuesta} destino={elegida.destino} origen="local" onIr={onIr} />}
    </section>
  )
}
