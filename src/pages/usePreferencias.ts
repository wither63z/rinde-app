import { useEffect, useState } from 'react'
import type { Preferencias } from '../schemas/preferencias.schemas'
import { EVENTO_PREFERENCIAS, guardarPreferencias, leerPreferencias } from '../services/preferenciasLocal'

/** Entrada: nada · Proceso: lee rinde:preferencias:v1 y escucha cambios · Salida: preferencias y un setter parcial. */
export function usePreferencias() {
  const [prefs, setPrefs] = useState<Preferencias>(leerPreferencias)
  useEffect(() => {
    const recargar = () => setPrefs(leerPreferencias())
    window.addEventListener(EVENTO_PREFERENCIAS, recargar)
    return () => window.removeEventListener(EVENTO_PREFERENCIAS, recargar)
  }, [])
  const cambiar = (parcial: Partial<Preferencias>) => setPrefs(guardarPreferencias({ ...leerPreferencias(), ...parcial }))
  return { prefs, cambiar }
}
