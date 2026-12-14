import { leerPreferencias } from './preferenciasLocal'

export type Toque = 'leve' | 'exito' | 'error'
type Vibrador = (toque: Toque) => Promise<void>

/** Patrones en ms para la web (Vibration API): leve = un pulso, error = dos pulsos. */
const PATRONES: Record<Toque, number[]> = { leve: [15], exito: [20, 60, 20], error: [40, 80, 40] }

const vibradorWeb: Vibrador = async (toque) => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(PATRONES[toque])
}

let vibrador: Vibrador = vibradorWeb

/** La app Android registra aquí expo-haptics; sin argumento vuelve a la vibración del navegador. */
export function registrarVibrador(fn?: Vibrador): void {
  vibrador = fn ?? vibradorWeb
}

/** Entrada: tipo de toque · Proceso: respeta la preferencia «Vibración al tocar» · Salida: vibración o nada. */
export function vibrar(toque: Toque = 'leve'): void {
  if (!leerPreferencias().vibracion) return
  void vibrador(toque).catch(() => {})
}
