import Search from 'lucide-react/icons/search'
import { useState } from 'react'
import { AYUDA_RINDE, CATEGORIAS_AYUDA, FRECUENTES, IDS_FRECUENTES, type Ayuda, type CategoriaAyuda } from '../../data/ayudaRinde'

const TIPOS = [FRECUENTES, ...CATEGORIAS_AYUDA] as const
type Tipo = typeof FRECUENTES | CategoriaAyuda
const delTipo = (a: Ayuda, t: Tipo) => (t === FRECUENTES ? IDS_FRECUENTES.includes(a.id) : a.categoria === t)
import { buscarAyuda } from '../../lib/buscarAyuda'
import type { DestinoGuia } from '../../schemas/guia.schemas'
import { RespuestaRindi } from './RespuestaRindi'

/** Preguntas rápidas: buscador por palabras y respuestas al instante, sin red ni cupo de IA. */
export function AtajosRindi({ onIr, onRespuesta }: { onIr: (d: DestinoGuia) => void; onRespuesta?: () => void }) {
  const [busqueda, setBusqueda] = useState('')
  const [elegida, setElegida] = useState<Ayuda | null>(null)
  const [categoria, setCategoria] = useState<Tipo>(FRECUENTES)
  const resultados = buscarAyuda(busqueda, AYUDA_RINDE)
  const elegir = (a: Ayuda) => { setElegida(a); onRespuesta?.() }
  return (
    <section className="panel-rinde min-w-0 space-y-3" aria-labelledby="atajos-rindi">
      <h3 id="atajos-rindi" className="titular text-lg">Preguntas rápidas</h3>
      <label className="block text-sm font-medium">
        <span className="flex items-center gap-1"><Search aria-hidden="true" size={16} /> Buscar por palabra (IVA, libras, 2x1…)</span>
        <input type="search" className="control-rinde" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </label>
      {!busqueda.trim() && (
        <div role="group" aria-label="Tipo de pregunta" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:hidden">
          {TIPOS.map((c) => (
            <button key={c} type="button" aria-label={c === FRECUENTES ? c : `Preguntas sobre ${c}`} aria-pressed={categoria === c} onClick={() => setCategoria(c)}
              className={`min-h-11 shrink-0 rounded-lg border-2 px-3 text-sm font-bold focus-visible:outline-2 ${categoria === c ? 'border-tinta bg-percha text-tinta' : 'border-borde-control bg-niebla text-tinta'}`}>
              {c}
            </button>
          ))}
        </div>
      )}
      {busqueda.trim()
        ? <FilaPreguntas ayudas={resultados} elegida={elegida} onElegir={elegir} />
        : <>
          {/* Celular: una sola fila del tipo elegido. PC: todas las categorías con su título. */}
          <div className="md:hidden"><FilaPreguntas ayudas={resultados.filter((a) => delTipo(a, categoria))} elegida={elegida} onElegir={elegir} /></div>
          {CATEGORIAS_AYUDA.map((c) => (
            <div key={c} className="hidden md:block">
              <h4 className="text-sm font-bold text-gris">{c}</h4>
              <FilaPreguntas ayudas={resultados.filter((a) => a.categoria === c)} elegida={elegida} onElegir={elegir} />
            </div>
          ))}
        </>}
      {resultados.length === 0 && <p className="text-sm text-gris">Prueba otra palabra o escribe tu pregunta abajo.</p>}
      {elegida && <RespuestaRindi texto={elegida.respuesta} destino={elegida.destino} origen="local" onIr={onIr} />}
    </section>
  )
}

/**
 * Fila de preguntas: en celular se desliza de lado (así «Pregúntale a Rindi» queda a la vista antes);
 * desde md se reparten en varias líneas.
 */
function FilaPreguntas({ ayudas, elegida, onElegir }: { ayudas: readonly Ayuda[]; elegida: Ayuda | null; onElegir: (a: Ayuda) => void }) {
  return (
    <ul className="-mx-1 mt-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible">
      {ayudas.map((a) => (
        <li key={a.id} className="shrink-0 snap-start md:shrink">
          <button type="button" aria-pressed={elegida?.id === a.id} onClick={() => onElegir(a)}
            className={`min-h-11 whitespace-nowrap rounded-full border px-3 text-left text-sm font-semibold focus-visible:outline-2 md:whitespace-normal ${elegida?.id === a.id ? 'border-tinta bg-tinta text-white' : 'border-borde-control bg-white'}`}>
            {a.pregunta}
          </button>
        </li>
      ))}
    </ul>
  )
}
