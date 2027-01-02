import {
  ahorroRedSchema, eventoSaludSchema, MAX_EVENTOS_SALUD, MAX_MENSAJE_SALUD, type AhorroRed, type EventoSalud,
} from '../schemas/salud.schemas'
import { almacen, leerJson, soloValidos } from './almacenLocal'

/** Fallos aislados y peticiones ahorradas. Solo en este dispositivo: nada de esto se envía. */
export const CLAVE_SALUD = 'rinde:salud:v1'

interface Salud { eventos: EventoSalud[]; ahorro: AhorroRed }
export interface ResumenSalud extends Salud {
  /** Fallos guardados (los 30 últimos como máximo). */
  fallos: number
  /** Fecha ISO del más reciente, o null si no hay ninguno. */
  ultimoFallo: string | null
}

function leer(): Salud {
  const crudo = leerJson(CLAVE_SALUD)
  const { eventos, ahorro } = (crudo && typeof crudo === 'object' ? crudo : {}) as Partial<Record<keyof Salud, unknown>>
  const contadores = ahorroRedSchema.safeParse(ahorro)
  return {
    eventos: soloValidos(eventoSaludSchema, eventos).validos.slice(0, MAX_EVENTOS_SALUD),
    ahorro: contadores.success ? contadores.data : { lecturas: 0, fichas: 0 },
  }
}

function guardar(salud: Salud): void {
  try {
    almacen()?.setItem(CLAVE_SALUD, JSON.stringify(salud))
  } catch { /* sin espacio: es un registro de ayuda, no un dato de la persona */ }
}

/**
 * Entrada: texto de un error · Proceso: quita lo que podría identificar a alguien o traer lo que escribió
 * (correos, enlaces, tokens, números largos y texto entre comillas dobles) · Salida: mensaje de una línea, ≤ 120 letras.
 */
export function limpiarMensaje(texto: string): string {
  return texto
    .replace(/"[^"]*"?/g, '[texto]')
    .replace(/[a-z][a-z+.-]*:\/\/\S+/gi, '[enlace]')
    .replace(/[^\s@]+@[^\s@]+/g, '[correo]')
    .replace(/\buser_\w+|\b[\w-]{24,}(\.[\w-]+)*/g, '[id]')
    .replace(/\d(?:[\s-]?\d){5,}/g, '[número]')
    .replace(/\s+/g, ' ').trim().slice(0, MAX_MENSAJE_SALUD)
}

/** Lo que se lanzó puede ser cualquier cosa, incluso algo que falla al leerlo. */
function textoDe(error: unknown): string {
  try {
    return error instanceof Error ? error.message || error.name : String(error)
  } catch {
    return 'Error desconocido'
  }
}

/** Entrada: nombre del bloque y lo que falló · Salida: evento guardado al frente. Nunca lanza: se llama desde un límite de errores. */
export function registrarFalloUi(bloque: string, error: unknown, ahora = new Date()): void {
  const evento = eventoSaludSchema.safeParse({
    bloque: bloque.trim().slice(0, 60) || 'sin nombre', mensaje: limpiarMensaje(textoDe(error)), fecha: ahora.toISOString(),
  })
  if (!evento.success) return
  const salud = leer()
  guardar({ ...salud, eventos: [evento.data, ...salud.eventos].slice(0, MAX_EVENTOS_SALUD) })
}

/** Suma una petición evitada: una lectura de IA repetida o una ficha de Open Food Facts ya guardada. */
export function anotarAhorroRed(tipo: keyof AhorroRed): void {
  const salud = leer()
  guardar({ ...salud, ahorro: { ...salud.ahorro, [tipo]: salud.ahorro[tipo] + 1 } })
}

/** Salida: lo que Cuenta puede mostrar sobre la salud de la app en este teléfono. */
export function resumenSaludLocal(): ResumenSalud {
  const salud = leer()
  return { ...salud, fallos: salud.eventos.length, ultimoFallo: salud.eventos[0]?.fecha ?? null }
}
