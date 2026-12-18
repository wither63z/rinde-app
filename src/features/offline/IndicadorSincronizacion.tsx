import CloudCheck from 'lucide-react/icons/cloud-check'
import CloudOff from 'lucide-react/icons/cloud-off'

/** Aviso discreto: solo aparece si hay algo por subir o si se acaba de subir. */
export function IndicadorSincronizacion({ pendientes, reciente }: { pendientes: number; reciente: boolean }) {
  if (pendientes > 0) {
    return (
      <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-aviso">
        <CloudOff aria-hidden="true" size={16} /> Pendiente de red ({pendientes})
      </p>
    )
  }
  if (!reciente) return null
  return (
    <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-rinde">
      <CloudCheck aria-hidden="true" size={16} /> Sincronizado
    </p>
  )
}
