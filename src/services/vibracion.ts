import { leerPreferencias } from './preferenciasLocal'

/**
 * Vocabulario háptico de Rinde (igual en iOS, Android y web):
 * seleccion = pestaña o interruptor · leve = abrir, cambiar A y B · medio = tomar la foto
 * exito = código leído, comparación lista, guardado · aviso = unidad por confirmar, lectura fallida · error = fallo grave
 */
export type Toque = 'seleccion' | 'leve' | 'medio' | 'exito' | 'aviso' | 'error'
type Vibrador = (toque: Toque) => Promise<void>

/** Patrones en ms para la web (Vibration API). En iOS Safari solo existe un toque único. */
const PATRONES: Record<Toque, number[]> = {
  seleccion: [8], leve: [15], medio: [25], exito: [20, 60, 20], aviso: [30, 90, 30], error: [40, 80, 40],
}
/** Un toque con significado (éxito, aviso…) tapa al toque genérico del mismo clic. */
const PAUSA_MS = 180
let ultimo = 0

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
  const ahora = Date.now()
  if (ahora - ultimo < PAUSA_MS && (toque === 'leve' || toque === 'seleccion')) return
  ultimo = ahora
  void vibrador(toque).catch(() => {})
}
