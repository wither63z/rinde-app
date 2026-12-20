import PencilLine from 'lucide-react/icons/pencil-line'
import WifiOff from 'lucide-react/icons/wifi-off'
import { useEffect, useState } from 'react'

/** Entrada: eventos online/offline del navegador · Salida: true mientras no hay red. */
export function useSinRed(): boolean {
  const [sinRed, setSinRed] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const actualizar = () => setSinRed(navigator.onLine === false)
    window.addEventListener('online', actualizar)
    window.addEventListener('offline', actualizar)
    return () => {
      window.removeEventListener('online', actualizar)
      window.removeEventListener('offline', actualizar)
    }
  }, [])
  return sinRed
}

/**
 * Foto puesta y sin internet: la lectura no puede empezar. Se dice en la vista y se ofrece
 * el camino que sí funciona (Manual), para que la foto no parezca un paso sin respuesta.
 * Con `durante`, la red se cortó con la lectura en curso: se dice eso en vez de «Leyendo…».
 */
export function AvisoSinRed({ onManual, durante = false }: { onManual?: () => void; durante?: boolean }) {
  return (
    <div role="status" className="space-y-2 rounded-xl border-l-[6px] border-tinta bg-white p-3">
      <p className="flex items-start gap-2 font-semibold text-tinta">
        <WifiOff aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
        {durante ? 'Se perdió la conexión mientras se leían las etiquetas.' : 'Sin internet no se pueden leer las etiquetas.'}
      </p>
      <p className="text-sm text-gris">Tu foto se queda aquí. Escribe los precios y la cantidad; el resultado sale al instante.</p>
      {onManual && (
        <button type="button" onClick={onManual}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-tinta px-3 font-semibold text-white">
          <PencilLine aria-hidden="true" size={18} /> Escribir los precios
        </button>
      )}
    </div>
  )
}
