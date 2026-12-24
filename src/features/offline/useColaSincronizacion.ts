import { useEffect, useState } from 'react'
import { estadoCola, sincronizarCola, suscribirCola, type EstadoCola } from '../../services/colaSincronizacion'
import { repositorioParaSubir } from '../../services/repositorio'
import { useDuenoSesion } from './useDuenoSesion'

/** Tiempo que se muestra «Sincronizado» tras una subida. */
const AVISO_MS = 4000
const REINTENTO_MS = 20_000

/**
 * Entrada: hay red (navegador o Expo) y sesión · Proceso: sube la cola al recuperar la red, al volver a la app
 * (con mala señal el teléfono no siempre avisa) y al cargar la sesión, que llega después de abrir · Salida: pendientes y si la última subida fue reciente.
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

  const cuenta = useDuenoSesion()

  useEffect(() => {
    if (!reciente) return
    const t = setTimeout(() => setReciente(false), AVISO_MS)
    return () => clearTimeout(t)
  }, [reciente])

  useEffect(() => {
    if (!online) return
    const subir = () => { if (document.visibilityState === 'visible') void sincronizarCola(repositorioParaSubir()) }
    subir()
    document.addEventListener('visibilitychange', subir)
    return () => document.removeEventListener('visibilitychange', subir)
  }, [online, cuenta])

  // Algo quedó pendiente aunque el teléfono dice tener red (respuesta perdida): un solo reintento, sin insistir.
  useEffect(() => {
    if (!online || !estado.pendientes) return
    const t = setTimeout(() => void sincronizarCola(repositorioParaSubir()), REINTENTO_MS)
    return () => clearTimeout(t)
  }, [online, estado.pendientes, cuenta])

  return { pendientes: estado.pendientes, reciente }
}
