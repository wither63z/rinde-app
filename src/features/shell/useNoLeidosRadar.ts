import { useEffect, useState } from 'react'
import { insigniaNovedades } from '../../lib/frescuraPrecio'
import { obtenerBoletin } from '../../services/boletinRadar'
import { EVENTO_PREFERENCIAS, leerPreferencias } from '../../services/preferenciasLocal'
import { obtenerRepositorio } from '../../services/repositorio'
import { EVENTO_VISITA_RADAR, leerVisitaRadar, marcarRadarLeido } from '../../services/visitaRadar'

/**
 * Entrada: si el Radar está abierto · Proceso: fechas de alertas verificadas + boletín de la IA frente a la última visita
 * Salida: texto de la insignia ("1"…"9", "+9") o null (sin novedades o globo desactivado en Cuenta)
 */
export function useNoLeidosRadar(enRadar: boolean): string | null {
  const [fechas, setFechas] = useState<string[]>([])
  const [visita, setVisita] = useState(leerVisitaRadar)
  const [globo, setGlobo] = useState(() => leerPreferencias().globoRadar)

  useEffect(() => {
    let activo = true
    void Promise.allSettled([obtenerRepositorio().listarAlertas({ status: 'verificado' }), obtenerBoletin()]).then(([a, b]) => {
      if (!activo) return
      const deAlertas = a.status === 'fulfilled' ? a.value.map((x) => x.verified_at ?? x.created_at) : []
      const deBoletin = b.status === 'fulfilled' && b.value.origen === 'ia' ? [b.value.generado] : []
      setFechas([...deAlertas, ...deBoletin])
    })
    return () => { activo = false }
  }, [])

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
