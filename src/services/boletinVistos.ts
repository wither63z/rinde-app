import { z } from 'zod'
import { MAX_VISTOS } from '../lib/rotarBoletin'

export const CLAVE_VISTOS = 'rinde:boletin_vistos:v1'
const vistosSchema = z.array(z.string().min(1).max(2000)).max(MAX_VISTOS)

/** Entrada: localStorage · Salida: enlaces de notas ya mostradas (vacío si no hay o no es válido). */
export function leerVistos(): string[] {
  try {
    const r = vistosSchema.safeParse(JSON.parse(localStorage.getItem(CLAVE_VISTOS) ?? '[]'))
    return r.success ? r.data : []
  } catch {
    return []
  }
}

export function guardarVistos(vistos: readonly string[]): void {
  try {
    localStorage.setItem(CLAVE_VISTOS, JSON.stringify(vistos.slice(0, MAX_VISTOS)))
  } catch {
    /* Sin almacenamiento: la rotación vale solo para esta visita. */
  }
}
