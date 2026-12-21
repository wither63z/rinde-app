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
  const texto = !online
    ? 'Sin conexión'
    : iaLista
      ? 'Listo'
      : 'Modo local'
  return (
    <div role="status" className="min-w-0 text-sm">
      <p className="font-medium">
        {texto}
      </p>
      {aviso && <p className="mt-2 max-w-44 text-xs">{aviso}</p>}
    </div>
  )
}
