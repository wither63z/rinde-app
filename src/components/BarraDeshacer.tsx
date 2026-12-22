import Undo2 from 'lucide-react/icons/undo-2'
import { useEffect } from 'react'

/** Cuánto dura la barra antes de cerrarse sola. */
export const DURACION_DESHACER_MS = 5000

/**
 * Entrada: mensaje y acciones · Salida: barra discreta con «Deshacer» que se cierra a los 5 s.
 * El mensaje se anuncia con aria-live; sin mensaje no se muestra nada. Solo props.
 */
export function BarraDeshacer({ mensaje, onDeshacer, onCerrar }: { mensaje: string | null; onDeshacer: () => void; onCerrar: () => void }) {
  useEffect(() => {
    if (!mensaje) return
    const t = setTimeout(onCerrar, DURACION_DESHACER_MS)
    return () => clearTimeout(t)
  }, [mensaje, onCerrar])

  return (
    <div aria-live="polite" className="min-h-0">
      {mensaje && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-tinta px-3 py-1 text-sm font-medium text-white">
          <span>{mensaje}</span>
          <button type="button" onClick={onDeshacer}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 font-semibold text-acento-tinta underline underline-offset-4">
            <Undo2 aria-hidden="true" size={16} /> Deshacer
          </button>
        </div>
      )}
    </div>
  )
}
