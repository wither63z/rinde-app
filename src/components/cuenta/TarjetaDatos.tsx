import Bell from 'lucide-react/icons/bell'
import Download from 'lucide-react/icons/download'
import Trash2 from 'lucide-react/icons/trash-2'
import { useState } from 'react'
import type { Preferencias } from '../../schemas/preferencias.schemas'
import { Interruptor } from './Interruptor'

const botonSec = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-borde-control px-3 font-semibold hover:bg-niebla'

/** Notificaciones y datos: globo del Radar, ahorro de datos, exportar y limpiar caché. Solo props. */
export function TarjetaDatos({ prefs, onCambio, onExportar, onLimpiar, mensaje }: {
  prefs: Preferencias
  onCambio: (p: Partial<Preferencias>) => void
  onExportar: (formato: 'json' | 'csv') => void
  onLimpiar: () => void
  mensaje: string | null
}) {
  const [confirmar, setConfirmar] = useState(false)
  const [errorBorrado, setErrorBorrado] = useState<string | null>(null)
  function cerrarConfirmacion() {
    setConfirmar(false)
    setErrorBorrado(null)
  }
  function intentarBorrar() {
    try {
      onLimpiar()
      cerrarConfirmacion()
    } catch (error) {
      setErrorBorrado(error instanceof Error ? error.message : 'No se pudo completar el borrado.')
    }
  }
  return (
    <section className="panel-rinde space-y-4" aria-labelledby="t-datos">
      <h2 id="t-datos" className="titular flex items-center gap-2 text-lg"><Bell aria-hidden="true" size={20} /> Notificaciones y datos</h2>
      <div className="divide-y divide-borde">
        <Interruptor id="globo-radar" etiqueta="Contador de alertas en Radar" ayuda="Muestra cuántas alertas nuevas hay desde tu última visita."
          activo={prefs.globoRadar} onCambio={(globoRadar) => onCambio({ globoRadar })} />
        <Interruptor id="ahorro-datos" etiqueta="Ahorro de datos móviles" ayuda="Envía fotos más livianas a la lectura con IA."
          activo={prefs.ahorroDatos} onCambio={(ahorroDatos) => onCambio({ ahorroDatos })} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Tus datos</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={botonSec} onClick={() => onExportar('csv')}><Download aria-hidden="true" size={18} /> Historial CSV</button>
          <button type="button" className={botonSec} onClick={() => onExportar('json')}><Download aria-hidden="true" size={18} /> Historial JSON</button>
        </div>
        {!confirmar ? (
          <button type="button" className={`${botonSec} w-full text-oferta`} onClick={() => setConfirmar(true)}><Trash2 aria-hidden="true" size={18} /> Borrar datos de este dispositivo</button>
        ) : (
          <div role="alertdialog" aria-labelledby="conf-limpiar" className="space-y-3 border-t border-borde pt-3">
            <p id="conf-limpiar" className="text-sm font-semibold">Se borrarán la lista y los datos locales de todas las cuentas, incluido el historial de invitado. No se borra tu cuenta ni lo guardado en línea. Si hay datos pendientes, no se borra nada. Tus preferencias se mantienen. No se puede deshacer.</p>
            {errorBorrado && <p role="alert" className="text-sm font-semibold text-oferta">{errorBorrado}</p>}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={botonSec} onClick={cerrarConfirmacion}>Cancelar</button>
              <button type="button" className="min-h-11 rounded-xl bg-oferta px-3 font-semibold text-white" onClick={intentarBorrar}>Sí, borrar los datos</button>
            </div>
          </div>
        )}
        <p aria-live="polite" className="min-h-5 text-sm text-gris">{mensaje}</p>
      </div>
    </section>
  )
}
