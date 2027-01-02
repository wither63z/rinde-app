import CircleCheck from 'lucide-react/icons/circle-check'
import WifiOff from 'lucide-react/icons/wifi-off'
import Calculator from 'lucide-react/icons/calculator'
import { useEffect, useState } from 'react'

/** Solo la web instalada anuncia la preparación de la copia local. */
function usePreparacion() {
  const [aviso, indicar] = useState('')
  useEffect(() => {
    if (!window.matchMedia?.('(display-mode: standalone)').matches || !('serviceWorker' in navigator)) return
    if (navigator.serviceWorker.controller) return
    let activo = true
    indicar('Preparando el uso sin conexión…')
    const espera = window.setTimeout(() => indicar('Abre Rinde con internet para completar la instalación.'), 15000)
    let cierre: number | undefined
    void navigator.serviceWorker.ready.then(() => {
      if (!activo) return
      window.clearTimeout(espera)
      indicar('Ya puedes abrir Rinde sin conexión.')
      cierre = window.setTimeout(() => indicar(''), 4500)
    })
    return () => {
      activo = false
      window.clearTimeout(espera)
      window.clearTimeout(cierre)
    }
  }, [])
  return aviso
}

export function EstadoApp({ online, iaLista }: { online: boolean; iaLista: boolean }) {
  const aviso = usePreparacion()
  const [Icono, color, texto] = !online
    ? [WifiOff, 'text-aviso', 'Sin conexión'] as const
    : iaLista
      ? [CircleCheck, 'text-rinde', 'Listo'] as const
      : [Calculator, 'text-gris', 'Modo local'] as const
  return (
    <div role="status" className="min-w-0 text-sm">
      <p className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 font-medium shadow-[0_0_0_1px_var(--color-borde)]">
        <Icono size={16} aria-hidden="true" data-estado={online ? 'conectado' : 'sin-red'} className={`shrink-0 ${color}`} />
        {texto}
      </p>
      {aviso && <p className="mt-2 max-w-44 text-xs">{aviso}</p>}
    </div>
  )
}
