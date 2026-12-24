import type { Destino } from '../../types/navegacion'

/** Un paso del recorrido: a qué pantalla ir, qué resaltar (data-tour) y qué decir en pocas palabras. */
export interface PasoRecorrido { pantalla: Destino; objetivo: string; titulo: string; texto: string }

export const PASOS_RECORRIDO: readonly PasoRecorrido[] = [
  { pantalla: 'escaner', objetivo: 'escaner', titulo: 'Escáner', texto: 'Toma la foto y revisa que los precios y las cantidades estén bien.' },
  { pantalla: 'escaner', objetivo: 'galeria', titulo: 'Usa una foto guardada', texto: 'Elígela de tu galería.' },
  { pantalla: 'escaner', objetivo: 'manual', titulo: 'Sin foto', texto: 'Escribe los precios y las cantidades. Si hay un 3×2, agrégalo.' },
  { pantalla: 'radar', objetivo: 'radar', titulo: 'Radar', texto: 'Mira alertas de otros compradores, noticias y consejos.' },
  { pantalla: 'rindi', objetivo: 'rindi', titulo: 'Rindi', texto: 'Pregúntale: «¿Me conviene este 3×2?».' },
  { pantalla: 'cuenta', objetivo: 'cuenta', titulo: 'Cuenta', texto: 'Ajusta el modo oscuro, el tamaño del texto y la vibración.' },
]
