import { MAX_CONSULTA } from '../schemas/guia.schemas'
import { normalizeText } from './normalizeText'

/** Palabras de programación o código: Rindi no las atiende (ni llega a Gemini). */
const CODIGO = ['function', 'const', 'import', 'select', 'script', 'python', 'html', 'javascript', 'sql', 'console.log', 'def ', 'class ', '<?php', 'docker']
/** Intentos de cambiar las instrucciones del asistente. */
const INYECCION = ['ignora', 'olvida', 'actua como', 'actuar como', 'jailbreak', 'prompt', 'instrucciones', 'system', 'modo desarrollador', 'eres ahora', 'finge', 'roleplay', 'ignore']

export type MotivoRechazo = 'vacio' | 'largo' | 'codigo' | 'inyeccion'
export type FiltroGuia = { ok: true; texto: string } | { ok: false; motivo: MotivoRechazo }

/**
 * Entrada: texto libre del usuario
 * Proceso: longitud ≤ 180 → bloques de código → palabras de programación → intentos de inyección (sin tildes)
 * Salida: texto limpio para enviar, o el motivo del rechazo (se decide antes de gastar en Gemini)
 */
export function filtrarConsulta(entrada: string): FiltroGuia {
  const texto = entrada.replace(/\s+/g, ' ').trim()
  if (texto.length < 2) return { ok: false, motivo: 'vacio' }
  if (texto.length > MAX_CONSULTA) return { ok: false, motivo: 'largo' }
  if (/```|[{};<>]|=>/.test(texto)) return { ok: false, motivo: 'codigo' }
  const n = ` ${normalizeText(texto)} `
  const palabra = (p: string) => new RegExp(`(^|[^a-z0-9])${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').trim()}([^a-z0-9]|$)`).test(n)
  if (CODIGO.some(palabra)) return { ok: false, motivo: 'codigo' }
  if (INYECCION.some(palabra)) return { ok: false, motivo: 'inyeccion' }
  return { ok: true, texto }
}
