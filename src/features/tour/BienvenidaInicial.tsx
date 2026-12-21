import X from 'lucide-react/icons/x'
import { useEffect, useRef, useState } from 'react'
import { marcarOnboardingVisto, onboardingVisto } from '../../services/onboardingLocal'

const PASOS = [
  { titulo: 'Fotografía ambos productos', texto: 'Incluye ambos productos y sus precios en una foto. También puedes usar dos fotos o escribir los datos a mano.' },
  { titulo: 'Mira cuál rinde más', texto: 'Rinde calcula cuánto pagas por gramo, mililitro o uso y te dice cuál conviene.' },
  { titulo: 'Sin cuenta y sin internet', texto: 'Puedes usarla ya, sin registrarte. Crea una cuenta solo si quieres guardar tu historial en la nube o publicar en el Radar.' },
] as const

/** Entrada: primera visita · Proceso: 3 pasos en lenguaje simple, descartable · Salida: rinde:onboarding:v1. */
export function BienvenidaInicial() {
  const [abierta, setAbierta] = useState(() => !onboardingVisto())
  const [paso, setPaso] = useState(0)
  const titulo = useRef<HTMLHeadingElement>(null)
  const actual = PASOS[paso]

  useEffect(() => { if (abierta) titulo.current?.focus() }, [abierta, paso])

  function cerrar() {
    marcarOnboardingVisto()
    setAbierta(false)
  }

  if (!abierta || !actual) return null
  const ultimo = paso === PASOS.length - 1
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-tinta/40 p-4 sm:place-items-center" onKeyDown={(e) => { if (e.key === 'Escape') cerrar() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo" className="panel-rinde w-full max-w-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-gris">Paso {paso + 1} de {PASOS.length}</p>
          <button type="button" onClick={cerrar} aria-label="Cerrar bienvenida" className="grid size-11 place-items-center rounded-full text-gris">
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <h2 id="bienvenida-titulo" ref={titulo} tabIndex={-1} className="titular text-2xl">{actual.titulo}</h2>
        <p className="text-gris">{actual.texto}</p>
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={cerrar} className="min-h-11 font-medium text-gris underline underline-offset-4">Saltar</button>
          <button type="button" className="boton-rinde" onClick={() => (ultimo ? cerrar() : setPaso(paso + 1))}>{ultimo ? 'Empezar' : 'Siguiente'}</button>
        </div>
      </section>
    </div>
  )
}
