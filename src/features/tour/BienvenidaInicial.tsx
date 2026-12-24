import X from 'lucide-react/icons/x'
import { useEffect, useRef, useState } from 'react'
import { marcarOnboardingVisto, onboardingVisto } from '../../services/onboardingLocal'

const PASOS = [
  { titulo: 'Compara a mano', texto: 'Escribe el precio y la cantidad. Si ya abriste Rinde, puedes comparar sin internet.' },
  { titulo: 'Mira cuál te conviene', texto: 'Mira cuál cuesta menos por la misma cantidad. Si las medidas son distintas, compara cuánto te dura cada uno.' },
  { titulo: 'Si comparas con fotos', texto: 'Que se vean los precios y las cantidades. Si no caben los dos, toma una foto de cada uno.' },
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
    <div className="fixed inset-0 z-50 grid place-items-end bg-velo p-4 sm:place-items-center" onKeyDown={(e) => { if (e.key === 'Escape') cerrar() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo" className="panel-rinde max-h-full w-full max-w-sm space-y-4 overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-gris">Guía opcional · Paso {paso + 1} de {PASOS.length}</p>
          <button type="button" onClick={cerrar} aria-label="Cerrar bienvenida" className="grid size-11 place-items-center rounded-full text-gris">
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <h2 id="bienvenida-titulo" ref={titulo} tabIndex={-1} className="titular text-2xl">{actual.titulo}</h2>
        <p className="text-gris">{actual.texto}</p>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={cerrar} className="boton-rinde w-full">Empezar</button>
          {!ultimo && (
            <button type="button" onClick={() => setPaso(paso + 1)} className="min-h-11 font-medium text-gris underline underline-offset-4">Siguiente</button>
          )}
        </div>
      </section>
    </div>
  )
}
