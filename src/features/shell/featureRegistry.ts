import { banderasModulos } from '../../services/configPublica'

export type Pantalla = 'escaner' | 'radar'

export const IDS_MODULO = [
  'tu_ahorro_real',
  'pulso_percha',
  'lista_presupuesto',
  'casos_sin_internet',
  'radar_resumen',
  'radar_historial',
  'radar_alertas',
  'radar_reportar',
] as const
export type IdModulo = (typeof IDS_MODULO)[number]

export interface Modulo {
  id: IdModulo
  pantalla: Pantalla
  titulo: string
  activo: boolean
  /** Posición dentro de su pantalla (menor primero). */
  orden: number
}

/** Registro plano: una fila por bloque. Para apagar uno, cambia su bandera en configPublica.ts. */
export const MODULOS: readonly Modulo[] = [
  { id: 'tu_ahorro_real', pantalla: 'escaner', titulo: 'Ahorro estimado', activo: banderasModulos.tuAhorroReal, orden: 1 },
  { id: 'pulso_percha', pantalla: 'escaner', titulo: 'Alertas de otros compradores', activo: banderasModulos.pulsoPercha, orden: 2 },
  { id: 'lista_presupuesto', pantalla: 'escaner', titulo: 'Lista y presupuesto', activo: banderasModulos.listaPresupuesto, orden: 3 },
  { id: 'casos_sin_internet', pantalla: 'escaner', titulo: 'Sin internet puedes', activo: banderasModulos.casosSinInternet, orden: 4 },
  { id: 'radar_resumen', pantalla: 'radar', titulo: 'Resumen de la semana', activo: banderasModulos.radarResumen, orden: 1 },
  { id: 'radar_historial', pantalla: 'radar', titulo: 'Historial de comparaciones', activo: banderasModulos.radarHistorial, orden: 2 },
  { id: 'radar_alertas', pantalla: 'radar', titulo: 'Alertas verificadas', activo: banderasModulos.radarAlertas, orden: 3 },
  { id: 'radar_reportar', pantalla: 'radar', titulo: 'Reportar una oferta', activo: banderasModulos.radarReportar, orden: 4 },
]

/** Bloques encendidos de una pantalla, en orden. */
export function modulosActivos(pantalla: Pantalla, registro: readonly Modulo[] = MODULOS): Modulo[] {
  return registro.filter((m) => m.pantalla === pantalla && m.activo).sort((x, y) => x.orden - y.orden)
}

/** ¿Está encendido este bloque? */
export function moduloActivo(id: IdModulo, registro: readonly Modulo[] = MODULOS): boolean {
  return registro.some((m) => m.id === id && m.activo)
}
