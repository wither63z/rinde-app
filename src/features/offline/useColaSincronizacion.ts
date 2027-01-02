import { useEffect, useState } from 'react'
import { esperaReintento, estadoCola, sincronizarCola, suscribirCola, type EstadoCola } from '../../services/colaSincronizacion'
import { repositorioParaSubir } from '../../services/repositorio'
import { useDuenoSesion } from './useDuenoSesion'

/** Tiempo que se muestra «Sincronizado» tras una subida. */
const AVISO_MS = 4000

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

  // Algo quedó pendiente aunque el teléfono dice tener red (respuesta perdida o servidor caído): se reintenta con
  // esperas que crecen hasta 5 min. Para al vaciarse la cola, al cambiar de cuenta o al perder la red. Cada envío
  // conserva su id, así que repetirlo no duplica.
  useEffect(() => {
    if (!online || !estado.pendientes) return
    let vigente = true
    let hechos = 0
    let t: ReturnType<typeof setTimeout> | undefined
    const programar = () => {
      t = setTimeout(() => {
        void sincronizarCola(repositorioParaSubir()).finally(() => {
          hechos += 1
          if (vigente) programar()
        })
      }, esperaReintento(hechos))
    }
    programar()
    return () => { vigente = false; clearTimeout(t) }
  }, [online, estado.pendientes, cuenta])

  return { pendientes: estado.pendientes, reciente }
}
