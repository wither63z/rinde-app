import Check from 'lucide-react/icons/check'
import { useRef, useState, type KeyboardEvent } from 'react'
import { CAPACIDADES } from './ecosistema'

const ULTIMA = CAPACIDADES.length - 1

/** Pestañas accesibles: flechas, Inicio y Fin cambian de función; solo la activa entra en el orden de tabulación. */
export function EcosistemaTabs() {
  const [activa, setActiva] = useState(0)
  const botones = useRef<(HTMLButtonElement | null)[]>([])
  const c = CAPACIDADES[activa]
  if (!c) return null

  function mover(e: KeyboardEvent) {
    const destino = { ArrowRight: activa === ULTIMA ? 0 : activa + 1, ArrowLeft: activa === 0 ? ULTIMA : activa - 1, Home: 0, End: ULTIMA }[e.key]
    if (destino === undefined) return
    e.preventDefault()
    setActiva(destino)
    botones.current[destino]?.focus()
  }

  return (
    <div className="mt-10 md:mt-12">
      <div role="tablist" aria-label="Funciones de Rinde" onKeyDown={mover} className="flex flex-wrap gap-2 border-b-4 border-tinta pb-4">
        {CAPACIDADES.map((f, i) => (
          <button key={f.id} ref={(el) => { botones.current[i] = el }} type="button" role="tab" id={`tab-${f.id}`} aria-controls="panel-ecosistema"
            aria-selected={i === activa} tabIndex={i === activa ? 0 : -1} onClick={() => setActiva(i)}
            className={`min-h-12 rounded-lg px-4 font-semibold transition-colors motion-reduce:transition-none md:text-lg ${i === activa ? 'bg-tinta text-white' : 'bg-niebla text-tinta hover:bg-borde'}`}>
            {f.pestana}
          </button>
        ))}
      </div>
      <div id="panel-ecosistema" role="tabpanel" aria-labelledby={`tab-${c.id}`} tabIndex={0} className="mt-8 md:mt-12">
        <div key={c.id} className="panel-entra grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h3 className="titular text-4xl text-balance md:text-5xl">{c.titulo}</h3>
            <p className="mt-4 max-w-[46ch] text-lg text-gris">{c.texto}</p>
            <ul className="mt-6 divide-y divide-borde border-y border-borde">
              {c.detalles.map((d) => (
                <li key={d} className="flex items-start gap-3 py-3 font-medium">
                  <Check aria-hidden="true" size={20} strokeWidth={3} className="mt-1 shrink-0 text-rinde" /> {d}
                </li>
              ))}
            </ul>
          </div>
          <c.Vista />
        </div>
      </div>
    </div>
  )
}
