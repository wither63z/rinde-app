import type { NotaBoletin } from '../schemas/boletin.schemas'

/** Hora de los medios que se leen, y la que se usa si el teléfono no dice la suya. */
export const ZONA_ECUADOR = 'America/Guayaquil'
const DIA_MS = 86_400_000

const zonaDelTelefono = () => Intl.DateTimeFormat().resolvedOptions().timeZone || ZONA_ECUADOR

/** Entrada: instante y zona · Salida: su día en esa zona, «2026-12-23». Con toISOString() saldría el día en UTC. */
export function diaEn(instante: Date, zona = ZONA_ECUADOR): string {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(instante)
  const parte = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? ''
  return `${parte('year')}-${parte('month')}-${parte('day')}`
}

const mediodia = (dia: string) => new Date(`${dia}T12:00:00Z`)

/**
 * Entrada: nota, hora actual y zona · Proceso: usa la hora exacta si viene; si solo hay día y es «mañana», es de hoy
 * (el Worker anterior contaba en UTC); más adelante que eso no es creíble · Salida: «23 dic 2026», nunca futura, o null.
 */
export function fechaNoticia({ fecha, publicada }: Pick<NotaBoletin, 'fecha' | 'publicada'>, ahora = new Date(), zona = zonaDelTelefono()): string | null {
  const hoy = diaEn(ahora, zona)
  const dia = publicada ? diaEn(new Date(publicada), zona) : fecha
  if (!dia || mediodia(dia).getTime() - mediodia(hoy).getTime() > DIA_MS) return null
  return mediodia(dia > hoy ? hoy : dia).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
