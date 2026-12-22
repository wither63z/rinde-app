/** Última visita al Radar en este dispositivo (para el contador de no leídos). */
export const CLAVE_VISITA_RADAR = 'rinde:radar_visto_en:v1'
export const EVENTO_VISITA_RADAR = 'rinde:radar:visita'

/** Sin almacenamiento (en una vista web de Android puede ser null) no hay contador, pero la app abre. */
export function leerVisitaRadar(): string | null {
  try {
    const v = localStorage.getItem(CLAVE_VISITA_RADAR)
    return v && !Number.isNaN(Date.parse(v)) ? v : null
  } catch {
    return null
  }
}

/** Marca como leído lo publicado hasta `ahora` (el shell pasa la hora de entrada al salir del Radar). */
export function marcarRadarLeido(ahora: Date = new Date()): void {
  try { localStorage.setItem(CLAVE_VISITA_RADAR, ahora.toISOString()) } catch { return }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_VISITA_RADAR))
}
