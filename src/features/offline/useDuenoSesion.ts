import { useEffect, useLayoutEffect } from 'react'
import { useSesion } from '../../contextos/sesion'
import { avisarCola } from '../../services/colaSincronizacion'
import { registrarDueno } from '../../services/duenoSesion'

/** Entrada: sesión del contexto · Proceso: anota de quién es lo que se guarde · Salida: id de la cuenta, si hay. */
export function useDuenoSesion(): string | undefined {
  const { usuario, cargando, sinComprobar } = useSesion()
  const id = usuario?.id
  const dueno = id ?? (cargando || sinComprobar ? undefined : null)
  // Antes que los demás efectos: quien lea o guarde al cambiar la sesión ya encuentra al dueño nuevo.
  useLayoutEffect(() => { registrarDueno(dueno) }, [dueno])
  useEffect(() => { avisarCola() }, [dueno])
  return id
}
