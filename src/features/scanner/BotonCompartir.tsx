import Share2 from 'lucide-react/icons/share-2'
import { useState } from 'react'
import type { ContenidoTarjeta } from '../../lib/tarjetaCompartir'
import { AVISO_COMPARTIR, compartirTarjeta } from '../../services/compartirImagen'

/** Botón «Compartir tarjeta»: genera la imagen 800x500 y avisa qué pasó (compartida, descargada o copiada). */
export function BotonCompartir({ contenido }: { contenido: ContenidoTarjeta }) {
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const compartir = async () => {
    setOcupado(true)
    setAviso(AVISO_COMPARTIR[await compartirTarjeta(contenido)])
    setOcupado(false)
  }
  return (
    <div>
      <button type="button" onClick={() => void compartir()} disabled={ocupado}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)] focus-visible:outline-2 disabled:opacity-60">
        <Share2 aria-hidden="true" size={18} /> Compartir tarjeta
      </button>
      <p role="status" aria-live="polite" className="mt-1 text-sm font-medium text-rinde">{aviso}</p>
    </div>
  )
}
