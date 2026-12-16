import { useEffect, useState } from 'react'

export const SALUDO = '¡Hola! Soy Rindi, ¿en qué puedo ayudarte hoy?'
const MS_POR_LETRA = 22

// Vive mientras la app esté abierta: al volver a Rindi el saludo ya está escrito.
let yaEscrito = false

/**
 * Entrada: callback opcional por letra escrita
 * Proceso: escribe el saludo letra por letra una sola vez por apertura de la app (al instante con movimiento reducido)
 * Salida: el texto; los lectores de pantalla reciben la frase completa desde el inicio
 */
export function SaludoRindi({ alEscribir }: { alEscribir?: (letra: string) => void }) {
  const [n, setN] = useState(() => {
    const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    return yaEscrito || reducido ? SALUDO.length : 0
  })
  useEffect(() => {
    if (n >= SALUDO.length) { yaEscrito = true; return }
    const t = setTimeout(() => {
      alEscribir?.(SALUDO[n] ?? '')
      setN(n + 1)
    }, MS_POR_LETRA)
    return () => clearTimeout(t)
  }, [n, alEscribir])
  const escribiendo = n < SALUDO.length
  return (
    <p className="text-gris">
      <span className="sr-only">{SALUDO}</span>
      <span aria-hidden="true">
        {SALUDO.slice(0, n)}
        {escribiendo && <span className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 bg-tinta motion-safe:animate-pulse" />}
      </span>
    </p>
  )
}
