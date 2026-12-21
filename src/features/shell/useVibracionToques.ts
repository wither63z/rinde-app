import { useEffect } from 'react'
import { vibrar } from '../../services/vibracion'

/** Controles que confirman el toque con vibración (botones, enlaces, pestañas, casillas). */
const SELECTOR = 'button:not(:disabled), a[href], [role="tab"], [role="switch"], input[type="checkbox"], input[type="radio"]'

/**
 * Entrada: clics en toda la app · Proceso: si el destino es un control, vibra leve
 * Salida: confirmación táctil sin tocar cada botón. Escucha en captura para no depender de stopPropagation.
 */
export function useVibracionToques(): void {
  useEffect(() => {
    const alTocar = (e: Event) => {
      // El label oculto de iOS también genera clics: se ignoran para no entrar en bucle.
      if (!(e.target instanceof Element) || e.target.closest('label[aria-hidden="true"]')) return
      const control = e.target.closest(SELECTOR)
      if (!control) return
      // Pestañas, interruptores y casillas: «selección»; el resto, un toque leve.
      const seleccion = control.matches('[role="tab"], [role="switch"], input[type="checkbox"], input[type="radio"], [aria-pressed]')
        || control.closest('nav[aria-label="Secciones de Rinde"]') !== null
      vibrar(seleccion ? 'seleccion' : 'leve')
    }
    document.addEventListener('click', alTocar, true)
    return () => document.removeEventListener('click', alTocar, true)
  }, [])
}
