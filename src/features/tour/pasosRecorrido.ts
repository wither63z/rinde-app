import type { Destino } from '../shell/BarraInferior'

/** Un paso del recorrido: a qué pantalla ir, qué resaltar (data-tour) y qué decir en pocas palabras. */
export interface PasoRecorrido { pantalla: Destino; objetivo: string; titulo: string; texto: string }

export const PASOS_RECORRIDO: readonly PasoRecorrido[] = [
  { pantalla: 'escaner', objetivo: 'escaner', titulo: 'Escáner', texto: 'Toma una foto de los dos productos con sus precios. Rinde te dice cuál rinde más.' },
  { pantalla: 'escaner', objetivo: 'galeria', titulo: 'Fotos que ya tienes', texto: 'Si ya tomaste la foto, elígela de la galería.' },
  { pantalla: 'escaner', objetivo: 'manual', titulo: 'Sin foto', texto: 'Si la foto falla, escribe precio y cantidad. También cuenta el 3x2 y el IVA.' },
  { pantalla: 'radar', objetivo: 'radar', titulo: 'Radar', texto: 'Ofertas engañosas que reporta la comunidad, noticias con fuente y consejos.' },
  { pantalla: 'rindi', objetivo: 'rindi', titulo: 'Rindi', texto: 'Pregúntame lo que no entiendas: unidades, IVA o promociones.' },
  { pantalla: 'cuenta', objetivo: 'cuenta', titulo: 'Cuenta', texto: 'Tema oscuro, texto grande, vibración y dónde quieres a Rindi.' },
]
