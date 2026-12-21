import { useEffect, useState } from 'react'
import { estadoCola, sincronizarCola, suscribirCola, type EstadoCola } from '../../services/colaSincronizacion'
import { obtenerRepositorio } from '../../adapters/repositorioHistorial'

/** Tiempo que se muestra «Sincronizado» tras una subida. */
const AVISO_MS = 4000

/**
 * Entrada: hay red (navegador o Expo) · Proceso: al recuperar la red sube la cola con
 * obtenerRepositorio() · Salida: pendientes y si la última subida fue reciente.
 */
export function useColaSincronizacion(online: boolean) {
  const [estado, setEstado] = useState<EstadoCola>(() => estadoCola())
  const [reciente, setReciente] = useState(false)

  useEffect(() => suscribirCola((nuevo) => {
    setEstado((previo) => {
      if (nuevo.sincronizadoEn !== null && nuevo.sincronizadoEn !== previo.sincronizadoEn) setReciente(true)
      return nuevo
    })
  }), [])

  useEffect(() => {
    if (!reciente) return
    const t = setTimeout(() => setReciente(false), AVISO_MS)
    return () => clearTimeout(t)
  }, [reciente])

  useEffect(() => {
    if (online) void sincronizarCola(obtenerRepositorio())
  }, [online])

  return { pendientes: estado.pendientes, reciente }
}
