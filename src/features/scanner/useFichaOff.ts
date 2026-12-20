import { useEffect, useState } from 'react'
import type { FichaOff } from '../../schemas/openFoodFacts.schemas'
import { buscarEnOpenFoodFacts } from '../../services/openFoodFacts'

export type EstadoFicha = { fase: 'inactivo' } | { fase: 'buscando' } | { fase: 'lista'; ficha: FichaOff } | { fase: 'sin-ficha' }

/**
 * Entrada: código y si ya está guardado en este dispositivo · Proceso: solo para códigos nuevos,
 * consulta Open Food Facts (máx. 4 s) · Salida: estado de la búsqueda; nunca lanza errores.
 */
export function useFichaOff(codigo: string, yaGuardado: boolean): EstadoFicha {
  const [estado, setEstado] = useState<EstadoFicha>({ fase: yaGuardado ? 'inactivo' : 'buscando' })
  useEffect(() => {
    if (yaGuardado) { setEstado({ fase: 'inactivo' }); return }
    let activo = true
    setEstado({ fase: 'buscando' })
    void buscarEnOpenFoodFacts(codigo).then((ficha) => {
      if (activo) setEstado(ficha ? { fase: 'lista', ficha } : { fase: 'sin-ficha' })
    })
    return () => { activo = false }
  }, [codigo, yaGuardado])
  return estado
}
