import { useState } from 'react'
import { AvatarRindi } from '../../src/components/rindi/AvatarRindi'
import { AYUDA_RINDE } from '../../src/data/ayudaRinde'

/** Preguntas y respuestas reales de la app: las que contesta al instante, sin red ni IA. */
const DUDAS = ['iva', 'promo', 'unidades'].flatMap((id) => AYUDA_RINDE.filter((a) => a.id === id))

/** Rindi, el asistente de la app, contesta aquí mismo las dudas que se tocan. */
export function Rindi() {
  const [id, setId] = useState(DUDAS[0]?.id)
  const duda = DUDAS.find((d) => d.id === id)
  if (!duda) return null
  return (
    <section aria-labelledby="rindi" className="overflow-hidden bg-cielo py-16 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-16">
        <div>
          <div data-aparece="salta" className="rindi-landing"><AvatarRindi tamano={168} /></div>
          <h2 id="rindi" data-aparece="" className="titular mt-8 max-w-[12ch] scroll-mt-60 text-[clamp(2.75rem,6.5vw,5.25rem)] text-balance">¿Dudas? Pregúntale a Rindi</h2>
          <p data-aparece="" className="mt-5 max-w-[34ch] text-xl">Es el asistente de Rinde. Las preguntas rápidas las contesta hasta sin internet.</p>
        </div>
        <div>
          <div role="group" aria-label="Preguntas para Rindi" className="flex flex-col items-end gap-3">
            {DUDAS.map((d, i) => (
              <button key={d.id} type="button" data-aparece="derecha" aria-pressed={d.id === id} onClick={() => setId(d.id)} style={{ transitionDelay: `${i * 90}ms` }}
                className={`min-h-12 rounded-2xl rounded-br-sm px-5 py-2.5 text-left text-lg font-semibold ${d.id === id ? 'bg-principal text-white' : 'bg-white text-tinta hover:bg-borde'}`}>
                {d.pregunta}
              </button>
            ))}
          </div>
          <div data-aparece="" className="mt-6 flex items-start gap-3" aria-live="polite">
            <div key={duda.id} className="rindi-landing shrink-0"><AvatarRindi feliz tamano={52} /></div>
            <p key={`r-${duda.id}`} className="panel-entra min-h-[11.5rem] flex-1 rounded-2xl rounded-tl-sm bg-white p-5 text-lg leading-relaxed sm:min-h-[9rem]">{duda.respuesta}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
