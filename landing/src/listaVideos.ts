/** Videos cortos de la landing. Los productos, precios y reportes son inventados. */
export interface VideoRinde {
  id: string
  titulo: string
  texto: string
  segundos: number
}

export const VIDEOS: readonly VideoRinde[] = [
  { id: 'compra', titulo: 'Tienes $20 y una lista', texto: 'Una compra entera con Rinde, parada por parada.', segundos: 35 },
  { id: 'comparar', titulo: 'El grande, ¿no?', texto: 'Una foto, dos precios y la cuenta hecha.', segundos: 20 },
  { id: 'chocolate', titulo: 'El chocolate', texto: 'Lo que cambia cuando sobran sesenta centavos.', segundos: 21 },
  { id: 'rindi', titulo: '¿Ya trae IVA?', texto: 'Rindi contesta las preguntas rápidas sin internet.', segundos: 15 },
  { id: 'radar', titulo: 'Otro ya cayó', texto: 'Mira en el Radar lo que vieron otros compradores.', segundos: 17 },
]
