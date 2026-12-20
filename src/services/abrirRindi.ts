/** Evento para abrir Rindi con una pregunta escrita desde cualquier pantalla, sin pasar props por toda la app. */
export const EVENTO_PREGUNTAR_RINDI = 'rinde:preguntar-rindi'

export function pedirRindi(pregunta: string): void {
  window.dispatchEvent(new CustomEvent<string>(EVENTO_PREGUNTAR_RINDI, { detail: pregunta }))
}

/** Entrada: función que recibe la pregunta · Salida: función para dejar de escuchar. */
export function alPedirRindi(cb: (pregunta: string) => void): () => void {
  const oir = (e: Event) => { if (e instanceof CustomEvent && typeof e.detail === 'string') cb(e.detail) }
  window.addEventListener(EVENTO_PREGUNTAR_RINDI, oir)
  return () => window.removeEventListener(EVENTO_PREGUNTAR_RINDI, oir)
}
