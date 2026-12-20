import type { DestinoGuia } from '../schemas/guia.schemas'
import { AYUDA_MAS } from './ayudaRindeMas'

export const CATEGORIAS_AYUDA = ['Comparar', 'Precios y promos', 'Lista', 'Radar', 'Cuenta y datos'] as const
export type CategoriaAyuda = (typeof CATEGORIAS_AYUDA)[number]
/** Primera pestaña: las dudas más comunes de cada sección, mezcladas. */
export const FRECUENTES = 'Preguntas frecuentes'
export const IDS_FRECUENTES: readonly string[] = ['comparar', 'manual', 'iva', 'promo', 'comprado', 'invitado', 'en-revision']

/** Pregunta frecuente de Rindi: responde al instante, sin red ni cupo de IA. */
export interface Ayuda {
  id: string
  pregunta: string
  respuesta: string
  /** Palabras (sin tildes) con que también se encuentra en el buscador. */
  palabras: readonly string[]
  destino: DestinoGuia | null
  categoria: CategoriaAyuda
}

const AYUDA_BASE: readonly Ayuda[] = [
  { id: 'comparar', categoria: 'Comparar', pregunta: '¿Cómo comparo dos productos?', destino: 'escaner', palabras: ['comparar', 'foto', 'duelo', 'escaner', 'camara'],
    respuesta: 'En Escáner toma una foto donde se vean los dos productos con su precio, o una foto de cada uno. Rinde calcula cuál cuesta menos por gramo, mililitro o unidad.' },
  { id: 'manual', categoria: 'Comparar', pregunta: '¿Y si no tengo internet?', destino: 'manual', palabras: ['internet', 'sin conexion', 'manual', 'escribir', 'offline'],
    respuesta: 'Usa Manual: escribe precio y cantidad de cada producto. El cálculo se hace en tu teléfono, sin red y sin gastar lecturas de IA.' },
  { id: 'iva', categoria: 'Precios y promos', pregunta: '¿El precio del cartel ya trae IVA?', destino: 'cuenta', palabras: ['iva', 'impuesto', '15', 'cartel', 'precio final'],
    respuesta: 'En Ecuador el precio de percha suele incluir el IVA del 15 %. Si el cartel dice «más IVA», márcalo en «¿El precio del cartel ya es el final?». En Cuenta eliges el ajuste por defecto.' },
  { id: 'unidades', categoria: 'Precios y promos', pregunta: '¿Puedo usar libras u onzas?', destino: 'manual', palabras: ['libra', 'onza', 'lb', 'oz', 'kilo', 'unidad', 'docena'],
    respuesta: 'Sí. En «¿En qué viene?» eliges libras, onzas, docenas y más; Rinde las convierte a gramos o unidades para comparar parejo.' },
  { id: 'promo', categoria: 'Precios y promos', pregunta: '¿Cómo cuento un 2x1 o un 3x2?', destino: 'manual', palabras: ['2x1', '3x2', 'promocion', 'oferta', 'segunda', 'descuento'],
    respuesta: 'En «¿Tiene promoción?» eliges 2x1, 3x2, segunda a mitad de precio o «lleva N por $X». Rinde calcula el precio real por unidad con la promo.' },
  { id: 'trae-menos', categoria: 'Radar', pregunta: '¿Qué es «trae menos que antes»?', destino: 'radar', palabras: ['trae menos', 'reduflacion', 'contenido', 'gramos menos'],
    respuesta: 'Es cuando un producto mantiene el precio pero baja su contenido. Rinde te avisa si ya lo habías guardado con más cantidad, y puedes reportarlo en el Radar.' },
  { id: 'reportar', categoria: 'Radar', pregunta: '¿Cómo reporto una oferta engañosa?', destino: 'radar', palabras: ['reportar', 'denunciar', 'enganosa', 'cobro', 'radar', 'alerta'],
    respuesta: 'En Radar, «Aporta al Radar»: elige oferta real, engañosa, trae menos o cobro irregular. Un inspector lo revisa antes de publicarlo.' },
  { id: 'lista', categoria: 'Lista', pregunta: '¿Cómo llevo mi lista y presupuesto?', destino: 'escaner', palabras: ['lista', 'presupuesto', 'whatsapp', 'compras', 'tope'],
    respuesta: 'En Escáner, el bloque «Lista y presupuesto»: suma productos, pon un tope y comparte la lista por WhatsApp. Se guarda solo en tu teléfono.' },
  { id: 'datos', categoria: 'Cuenta y datos', pregunta: '¿Rinde guarda mis fotos?', destino: 'cuenta', palabras: ['privacidad', 'fotos', 'datos', 'borrar', 'exportar'],
    respuesta: 'No. La foto solo se usa para leer precio y cantidad. En Cuenta puedes exportar tu historial o limpiar los datos de este teléfono.' },
]

export const AYUDA_RINDE: readonly Ayuda[] = [...AYUDA_BASE, ...AYUDA_MAS]
