import { useCallback, useEffect, useState } from 'react'
import { demoAlerts } from '../../data/demoAlerts'
import { obtenerRepositorio } from '../../adapters/repositorioHistorial'
import type { PriceAlert, Scan } from '../../types/repositorio'
import { useSesion } from '../sesion/contexto'

export interface DatosInicio {
  scans: Scan[]
  /** Alertas verificadas cargadas del repositorio (para detectar reduflación). */
  alertas: PriceAlert[]
  /** Alertas para el pulso: las reales o, sin sesión o en modo mock, los ejemplos ficticios. */
  alertasPulso: PriceAlert[]
  esDemo: boolean
  cargando: boolean
  recargar: () => Promise<void>
}

/**
 * Entrada: sesión actual · Proceso: carga duelos y alertas verificadas con obtenerRepositorio()
 * Salida: datos para el escáner (ahorro, pulso y detección de reduflación) y una función para recargar
 */
export function useDatosInicio(): DatosInicio {
  const { usuario } = useSesion()
  const [scans, setScans] = useState<Scan[]>([])
  const [alertas, setAlertas] = useState<PriceAlert[]>([])
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    const repo = obtenerRepositorio()
    const [s, a] = await Promise.allSettled([repo.listarEscaneos(), repo.listarAlertas({ status: 'verificado' })])
    setScans(s.status === 'fulfilled' ? s.value : [])
    setAlertas(a.status === 'fulfilled' ? a.value : [])
    setCargando(false)
  }, [])

  useEffect(() => {
    let vigente = true
    void recargar().catch(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [recargar, usuario?.id])

  const esDemo = !usuario || obtenerRepositorio().nombre === 'mock'
  const alertasPulso = esDemo && alertas.length === 0 ? demoAlerts() : alertas
  return { scans, alertas, alertasPulso, esDemo, cargando, recargar }
}
