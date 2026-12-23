import { useCallback, useState } from 'react'
import { obtenerRepositorio } from '../../services/repositorio'

/** El resumen y el CSV usan la misma vista provisional que las tarjetas. */
export function useQuitar() {
  const [quitados, recordar] = useState<string[]>([])
  const [oculto, ocultar] = useState<string | null>(null)
  const [error, avisar] = useState('')
  const [guardando, guardar] = useState(false)
  const confirmar = useCallback(async () => {
    if (!oculto) return
    guardar(true)
    try {
      await obtenerRepositorio().eliminarEscaneo(oculto)
      recordar(ids => [...ids, oculto])
    } catch {
      avisar('No se pudo quitar la comparación. Vuelve a intentarlo.')
    } finally {
      ocultar(null)
      guardar(false)
    }
  }, [oculto])
  return {
    visible: (id: string) => id !== oculto && !quitados.includes(id), error,
    quitar: oculto ? undefined : (id: string) => { avisar(''); ocultar(id) },
    barra: {
      mensaje: oculto && !guardando ? 'Quitaste una comparación.' : null,
      onCerrar: confirmar,
      onDeshacer: () => ocultar(null),
    },
  }
}
