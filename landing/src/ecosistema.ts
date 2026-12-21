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
  /** Una o dos frases, solo con lo que ya hace la app. */
  texto: string
  Vista: ComponentType
}

export const CAPACIDADES: readonly Capacidad[] = [
  {
    id: 'duelo', pestana: 'Escáner', Vista: VistaDuelo, titulo: 'Una foto y sabes cuál conviene',
    texto: 'Compara aunque uno venga en libras y el otro en kilos. Incluye IVA y promociones como 2x1 o 3x2.',
  },
  {
    id: 'codigo', pestana: 'Código de barras', Vista: VistaCodigo, titulo: 'Pasa el código y mira si subió',
    texto: 'Rinde recuerda el último precio que guardaste y te dice cuánto cambió.',
  },
  {
    id: 'lista', pestana: 'Lista', Vista: VistaLista, titulo: 'Sabes cuánto llevas antes de la caja',
    texto: 'Pon un tope y Rinde te avisa antes de pasarte.',
  },
  {
    id: 'radar', pestana: 'Radar', Vista: VistaRadar, titulo: 'Lo que otros ya notaron',
    texto: 'La comunidad reporta envases que traen menos y ofertas engañosas. Un inspector los verifica.',
  },
  {
    id: 'rindi', pestana: 'Rindi', Vista: VistaRindi, titulo: 'Rindi te explica la cuenta',
    texto: 'Resuelve tus dudas sobre precios, IVA y promociones.',
  },
]
