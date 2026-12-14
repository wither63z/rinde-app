import { useState } from 'react'

/**
 * Entrada: condición para montar · Proceso: una vez verdadera queda fija · Salida: si se monta.
 * La vista web nunca se desmonta después (llamadas nativas en curso, p. ej. la cámara, la necesitan).
 */
export function useMontajeEstable(condicion: boolean): boolean {
  const [montado, setMontado] = useState(condicion)
  if (condicion && !montado) setMontado(true)
  return montado || condicion
}
