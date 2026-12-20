import { useEffect, useMemo, useState } from 'react'
import { NOTAS_POR_VEZ, claveNota, ordenarPorNovedad, registrarVistos, tramo } from '../../lib/rotarBoletin'
import type { NotaBoletin } from '../../schemas/boletin.schemas'
import { guardarVistos, leerVistos } from '../../services/boletinVistos'

/**
 * Entrada: notas del boletín
 * Proceso: ordena las no vistas primero (según lo guardado al llegar) y muestra 4 a la vez
 * Salida: notas visibles, si hay más y la acción «Ver otras noticias»; lo mostrado se guarda como visto
 */
export function useBoletinRotativo(notas: readonly NotaBoletin[]) {
  const [vistosAlLlegar] = useState(leerVistos)
  const [inicio, setInicio] = useState(0)
  const ordenadas = useMemo(() => ordenarPorNovedad(notas, vistosAlLlegar), [notas, vistosAlLlegar])
  const visibles = tramo(ordenadas, inicio)
  const claves = visibles.map(claveNota).join('|')
  useEffect(() => {
    if (claves) guardarVistos(registrarVistos(leerVistos(), claves.split('|')))
  }, [claves])
  return {
    visibles,
    hayMas: ordenadas.length > NOTAS_POR_VEZ,
    verOtras: () => setInicio((i) => (i + NOTAS_POR_VEZ) % Math.max(ordenadas.length, 1)),
  }
}
