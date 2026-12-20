import LoaderCircle from 'lucide-react/icons/loader-circle'
import PencilLine from 'lucide-react/icons/pencil-line'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import { useEffect, useState } from 'react'
import type { DuelState } from './useDuelScan'
import { AvisoSinRed, useSinRed } from './AvisoSinRed'

/** A partir de aquí se ofrece seguir a mano: con señal débil la lectura puede tardar. */
export const ESPERA_LARGA_MS = 8000

/**
 * Estado de la lectura junto a la acción que la inició: leyendo (con salida a Manual si tarda)
 * o fallo (motivo + «Corregir a mano» + reintento) sin tener que buscar al final de la página.
 */
export function EstadoLectura({ estado, ocupado, puedeReintentar, onReintentar, onManual, onSignIn }: {
  estado: DuelState; ocupado: boolean; puedeReintentar: boolean
  onReintentar: () => void; onManual?: () => void; onSignIn?: () => void
}) {
  const sinRed = useSinRed()
  const [tarda, setTarda] = useState(false)
  useEffect(() => {
    if (!ocupado) return
    const t = setTimeout(() => setTarda(true), ESPERA_LARGA_MS)
    return () => { clearTimeout(t); setTarda(false) }
  }, [ocupado])

  if (ocupado && sinRed) return <AvisoSinRed onManual={onManual} durante />
  if (ocupado) {
    return (
      <div className="panel-rinde">
        <p className="flex items-center gap-2 font-semibold text-tinta">
          <LoaderCircle aria-hidden="true" size={20} className="motion-safe:animate-spin" /> Leyendo las etiquetas…
        </p>
        {tarda && onManual && (
          <p className="mt-2 text-sm text-gris">
            Con señal débil puede tardar.{' '}
            <button type="button" onClick={onManual} className="min-h-11 font-semibold text-tinta underline underline-offset-4">Seguir a mano</button>
          </p>
        )}
      </div>
    )
  }
  if (estado.fase === 'captura' && sinRed && puedeReintentar) return <AvisoSinRed onManual={onManual} />
  if (estado.fase !== 'fallo') return null
  return (
    <div className="space-y-2">
      <p role="alert" className="flex items-start gap-2 rounded-xl border-l-[6px] border-oferta bg-white p-3 font-medium text-oferta">
        <TriangleAlert aria-hidden="true" size={20} className="mt-0.5 shrink-0" /> {estado.motivo}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {onManual && (
          <button type="button" onClick={onManual}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tinta px-3 font-semibold text-white">
            <PencilLine aria-hidden="true" size={18} /> Corregir a mano
          </button>
        )}
        {estado.reintentable && puedeReintentar && (
          <button type="button" onClick={onReintentar}
            className="min-h-12 rounded-xl bg-white px-3 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde-control)]">
            Reintentar con las mismas fotos
          </button>
        )}
      </div>
      {estado.requiresSignIn && onSignIn && (
        <button type="button" onClick={onSignIn} className="min-h-11 rounded-xl bg-tinta px-4 font-semibold text-white">Iniciar sesión</button>
      )}
    </div>
  )
}
