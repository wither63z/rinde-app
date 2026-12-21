import { useState } from 'react'

// Al cambiar la versión, actualizar también el estado de las pruebas de usuarios recurrentes.
export const VERSION_TERMINOS = '1.0'
export const CLAVE_TERMINOS = 'rinde:terminos'

export function useAceptacion() {
  const [aceptado, cambiar] = useState(() => {
    try { return localStorage.getItem(CLAVE_TERMINOS) === VERSION_TERMINOS }
    catch { return false }
  })
  function aceptar() {
    try { localStorage.setItem(CLAVE_TERMINOS, VERSION_TERMINOS) }
    catch { /* Solo se acepta para esta visita si el dispositivo bloquea el almacenamiento. */ }
    cambiar(true)
    window.scrollTo(0, 0)
  }
  return { aceptado, aceptar }
}
