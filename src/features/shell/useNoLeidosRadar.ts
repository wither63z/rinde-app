import { useCallback, useEffect, useState } from 'react'
import { insigniaNovedades } from '../../lib/frescuraPrecio'
import { refrescarConteo } from '../../lib/radarNotificaciones'
import { EVENTO_PREFERENCIAS, leerPreferencias } from '../../services/preferenciasLocal'
import { obtenerRepositorio } from '../../adapters/repositorioHistorial'
import { EVENTO_VISITA_RADAR, leerVisitaRadar, marcarRadarLeido } from '../../services/visitaRadar'

/**
 * Entrada: si el Radar está abierto · Proceso: solo alertas comunitarias verificadas frente a la última visita
 * (las noticias IA/RSS y los consejos no cuentan). Se refresca al abrir, al entrar al Radar y al volver a la app;
 * si la consulta falla se conserva el último estado
 * Salida: texto de la insignia ("1"…"9", "+9") o null (sin novedades o globo desactivado en Cuenta)
 */
export function useNoLeidosRadar(enRadar: boolean): string | null {
  const [fechas, setFechas] = useState<string[]>([])
  const [visita, setVisita] = useState(leerVisitaRadar)
  const [globo, setGlobo] = useState(() => leerPreferencias().globoRadar)

  const refrescar = useCallback(() => {
    void refrescarConteo(() => obtenerRepositorio().listarAlertas({ status: 'verificado' }), setFechas)
  }, [])

  useEffect(() => { if (enRadar) refrescar() }, [enRadar, refrescar])
  useEffect(() => {
    refrescar()
    const alVolver = () => { if (document.visibilityState === 'visible') refrescar() }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [refrescar])

  useEffect(() => {
    const alVisitar = () => setVisita(leerVisitaRadar())
    const alCambiar = () => setGlobo(leerPreferencias().globoRadar)
    window.addEventListener(EVENTO_VISITA_RADAR, alVisitar)
    window.addEventListener(EVENTO_PREFERENCIAS, alCambiar)
    return () => {
      window.removeEventListener(EVENTO_VISITA_RADAR, alVisitar)
      window.removeEventListener(EVENTO_PREFERENCIAS, alCambiar)
    }
  }, [])

  // Leído = lo publicado hasta la hora de entrar; se guarda al salir del Radar o al cerrar la página.
  useEffect(() => {
    if (!enRadar) return
    const entrada = new Date()
    const guardar = () => marcarRadarLeido(entrada)
    window.addEventListener('pagehide', guardar)
    return () => { window.removeEventListener('pagehide', guardar); guardar() }
  }, [enRadar])

  return globo && !enRadar ? insigniaNovedades(fechas, visita) : null
}
