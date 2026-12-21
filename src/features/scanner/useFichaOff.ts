import { useEffect, useState } from 'react'
import type { FichaOff } from '../../schemas/openFoodFacts.schemas'
import { fichaOffEnCache } from '../../services/cacheFichasOff'
import { buscarEnOpenFoodFacts } from '../../services/openFoodFacts'

export type EstadoFicha = { fase: 'inactivo' } | { fase: 'buscando' } | { fase: 'lista'; ficha: FichaOff } | { fase: 'sin-ficha' }

function inicial(codigo: string, yaGuardado: boolean): EstadoFicha {
  if (yaGuardado) return { fase: 'inactivo' }
  const ficha = fichaOffEnCache(codigo)
  return ficha ? { fase: 'lista', ficha } : { fase: 'buscando' }
}

/**
 * Entrada: código y si ya está guardado en este dispositivo · Proceso: solo para códigos nuevos,
 * usa la ficha guardada (al instante, sin señal) o consulta Open Food Facts (máx. 4 s) · Salida: estado de la búsqueda; nunca lanza errores.
 */
export function useFichaOff(codigo: string, yaGuardado: boolean): EstadoFicha {
  const [estado, setEstado] = useState<EstadoFicha>(() => inicial(codigo, yaGuardado))
  useEffect(() => {
    const primero = inicial(codigo, yaGuardado)
    setEstado(primero)
    if (primero.fase !== 'buscando') return
    let activo = true
    void buscarEnOpenFoodFacts(codigo).then((ficha) => {
      if (activo) setEstado(ficha ? { fase: 'lista', ficha } : { fase: 'sin-ficha' })
    })
    return () => { activo = false }
  }, [codigo, yaGuardado])
  return estado
}
