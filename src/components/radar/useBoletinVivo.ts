import { useEffect, useState } from 'react'
import type { Boletin } from '../../schemas/boletin.schemas'
import { obtenerBoletin } from '../../services/boletinRadar'

/** Mientras el Radar sigue abierto, se vuelve a pedir el boletín cada 30 min. */
export const REFRESCO_BOLETIN_MS = 30 * 60 * 1000

/**
 * Entrada: nada · Proceso: pide el boletín al montar, cada 30 min y al volver a la pestaña
 * (el Worker lo regenera como mucho cada 6 h, así que repetir la petición es barato)
 * Salida: el boletín más reciente; si una recarga falla, se conserva el último bueno.
 */
export function useBoletinVivo(): Boletin | null {
  const [boletin, setBoletin] = useState<Boletin | null>(null)
  useEffect(() => {
    let control = new AbortController()
    const pedir = () => {
      control.abort()
      control = new AbortController()
      void obtenerBoletin(control.signal).then((nuevo) => {
        setBoletin((actual) => actual && actual.origen !== 'local' && nuevo.origen === 'local' ? actual : nuevo)
      })
    }
    const alVolver = () => { if (document.visibilityState === 'visible') pedir() }
    pedir()
    const intervalo = setInterval(pedir, REFRESCO_BOLETIN_MS)
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      control.abort()
      clearInterval(intervalo)
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [])
  return boletin
}
