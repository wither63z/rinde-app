import X from 'lucide-react/icons/x'
import { useEffect, useRef } from 'react'
import type { Destino } from '../shell/BarraInferior'
import { PASOS_RECORRIDO } from './pasosRecorrido'

const CLASE = 'tour-foco'

/**
 * Entrada: paso actual y callbacks · Proceso: abre la pantalla del paso, resalta su elemento (data-tour) y lo trae a la vista
 * Salida: panel no bloqueante con Atrás / Siguiente y «Salir» siempre visible (también con Escape)
 */
export function RecorridoGuiado({ paso, onPaso, onSalir, onIr }: {
  paso: number; onPaso: (n: number) => void; onSalir: () => void; onIr: (d: Destino) => void
}) {
  const actual = PASOS_RECORRIDO[paso]
  const titulo = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!actual) return
    onIr(actual.pantalla)
    let el: Element | null = null
    const t = setTimeout(() => {
      // Puede haber dos (barra del teléfono y menú de PC): se resalta el visible.
      el = [...document.querySelectorAll(`[data-tour="${actual.objetivo}"]`)].find((e) => (e as HTMLElement).offsetParent !== null) ?? null
      el?.classList.add(CLASE)
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      el?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
      titulo.current?.focus()
    }, 120)
    return () => { clearTimeout(t); el?.classList.remove(CLASE) }
  }, [actual, onIr])

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onSalir() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onSalir])

  if (!actual) return null
  const ultimo = paso === PASOS_RECORRIDO.length - 1
  return (
    <section role="dialog" aria-modal="false" aria-labelledby="tour-titulo" aria-describedby="tour-texto"
      className="fixed inset-x-3 bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-md rounded-2xl border-2 border-tinta bg-white p-4 shadow-[0_16px_40px_-12px_rgb(19_35_63/.55)] lg:bottom-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold tracking-wide text-gris uppercase">Paso {paso + 1} de {PASOS_RECORRIDO.length}</p>
        <button type="button" onClick={onSalir} className="-m-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-gris underline underline-offset-4">
          <X aria-hidden="true" size={16} /> Salir
        </button>
      </div>
      <h2 id="tour-titulo" ref={titulo} tabIndex={-1} className="titular text-2xl outline-none">{actual.titulo}</h2>
      <p id="tour-texto" className="mt-1">{actual.texto}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" disabled={paso === 0} onClick={() => onPaso(paso - 1)}
          className="min-h-12 rounded-xl border border-borde font-semibold disabled:opacity-40">Atrás</button>
        <button type="button" onClick={() => (ultimo ? onSalir() : onPaso(paso + 1))}
          className="min-h-12 rounded-xl bg-tinta font-semibold text-white">{ultimo ? 'Terminar' : 'Siguiente'}</button>
      </div>
    </section>
  )
}
