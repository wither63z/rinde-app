import { useEffect } from 'react'
import { aplicarPreferencias, EVENTO_PREFERENCIAS } from '../../services/preferenciasLocal'

/** Aplica tema y texto grande al iniciar, al guardar en Cuenta y cuando el teléfono cambia de claro a oscuro. */
export function useAplicarPreferencias() {
  useEffect(() => {
    const aplicar = () => aplicarPreferencias()
    aplicar()
    window.addEventListener(EVENTO_PREFERENCIAS, aplicar)
    const medio = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-color-scheme: dark)')
    medio?.addEventListener('change', aplicar)
    return () => {
      window.removeEventListener(EVENTO_PREFERENCIAS, aplicar)
      medio?.removeEventListener('change', aplicar)
    }
  }, [])
}
