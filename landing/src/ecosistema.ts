import type { ComponentType } from 'react'
import { VistaCodigo } from './vistas/VistaCodigo'
import { VistaDuelo } from './vistas/VistaDuelo'
import { VistaLista } from './vistas/VistaLista'
import { VistaRadar } from './vistas/VistaRadar'
import { VistaRindi } from './vistas/VistaRindi'

export interface Capacidad {
  id: string
  pestana: string
  titulo: string
  texto: string
  /** Solo lo que ya hace la app publicada: nada de funciones por venir. */
  detalles: readonly string[]
  Vista: ComponentType
}

export const CAPACIDADES: readonly Capacidad[] = [
  {
    id: 'duelo', pestana: 'Escáner', Vista: VistaDuelo, titulo: 'Dos productos, una foto, un veredicto',
    texto: 'Rinde pone los dos en la misma medida antes de compararlos, aunque uno venga en libras y el otro en kilos.',
    detalles: ['Libras, onzas, arrobas, quintales y galones', 'IVA 0 % o 15 %, incluido o por sumar', 'Promos 2x1, 3x2, segunda al 50 % y «lleva N por $X»'],
  },
  {
    id: 'codigo', pestana: 'Código de barras', Vista: VistaCodigo, titulo: 'Pasa el código y mira si subió',
    texto: 'Rinde recuerda el último precio que guardaste y te dice cuánto cambió. No gasta lecturas de IA.',
    detalles: ['Tus precios guardados salen al instante y sin internet', 'Nombre y contenido desde Open Food Facts', 'Se actualiza cuando guardas un duelo del mismo producto'],
  },
  {
    id: 'lista', pestana: 'Lista', Vista: VistaLista, titulo: 'Sabes cuánto llevas antes de la caja',
    texto: 'Pon un tope, marca lo que ya está en el coche y corrige el precio con lo que pagaste.',
    detalles: ['Aviso al acercarte al tope y al pasarte', 'Texto limpio para enviar por WhatsApp', 'Se guarda en tu teléfono, sin cuenta'],
  },
  {
    id: 'radar', pestana: 'Radar', Vista: VistaRadar, titulo: 'Lo que otros ya notaron',
    texto: 'La comunidad reporta envases que traen menos, ofertas engañosas y cobros distintos al cartel.',
    detalles: ['Los reportes parecidos se juntan en uno solo', 'Un inspector decide cuál recibe el sello de verificado', 'Boletín con noticias que citan medio y fecha'],
  },
  {
    id: 'rindi', pestana: 'Rindi', Vista: VistaRindi, titulo: 'Rindi te explica la cuenta',
    texto: 'Tu guía de compras responde dudas de precios, IVA, promociones y de cómo usar la app.',
    detalles: ['Preguntas rápidas que funcionan sin internet', 'Solo habla de compras y de Rinde', 'Descarta código e intentos de cambiar sus reglas'],
  },
]
