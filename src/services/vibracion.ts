import { leerPreferencias } from './preferenciasLocal'

export type Toque = 'leve' | 'exito' | 'error'
type Vibrador = (toque: Toque) => Promise<void>

/** Patrones en ms para la web (Vibration API): leve = un pulso, error = dos pulsos. */
const PATRONES: Record<Toque, number[]> = { leve: [15], exito: [20, 60, 20], error: [40, 80, 40] }

let interruptorIos: HTMLLabelElement | null = null

/** Safari (iOS 18+) no tiene navigator.vibrate, pero da un toque háptico al cambiar un <input switch>. */
function tocarIos(): void {
  if (typeof document === 'undefined') return
  if (!interruptorIos) {
    interruptorIos = document.createElement('label')
    interruptorIos.setAttribute('aria-hidden', 'true')
    interruptorIos.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden'
    const casilla = document.createElement('input')
    casilla.type = 'checkbox'
    casilla.setAttribute('switch', '')
    casilla.tabIndex = -1
    interruptorIos.append(casilla)
    document.body.append(interruptorIos)
  }
  interruptorIos.click()
}

const vibradorWeb: Vibrador = async (toque) => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(PATRONES[toque])
  else tocarIos()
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
