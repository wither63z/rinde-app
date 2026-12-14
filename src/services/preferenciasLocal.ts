import { PREFERENCIAS_INICIALES, preferenciasSchema, type Preferencias } from '../schemas/preferencias.schemas'
import type { ConfigIva } from '../lib/promosIva'

export const CLAVE_PREFERENCIAS = 'rinde:preferencias:v1'
/** Evento para que App y las pantallas abiertas apliquen el cambio al instante. */
export const EVENTO_PREFERENCIAS = 'rinde:preferencias'

const hayAlmacen = () => typeof localStorage !== 'undefined'

/** Entrada: localStorage · Proceso: JSON.parse + safeParse · Salida: preferencias válidas o las iniciales. */
export function leerPreferencias(): Preferencias {
  if (!hayAlmacen()) return PREFERENCIAS_INICIALES
  try {
    const crudo = localStorage.getItem(CLAVE_PREFERENCIAS)
    if (!crudo) return PREFERENCIAS_INICIALES
    const r = preferenciasSchema.safeParse(JSON.parse(crudo))
    return r.success ? r.data : PREFERENCIAS_INICIALES
  } catch {
    return PREFERENCIAS_INICIALES
  }
}

/** Guarda solo si pasa Zod y avisa a quien escuche. Devuelve lo que quedó guardado. */
export function guardarPreferencias(p: Preferencias): Preferencias {
  const r = preferenciasSchema.safeParse(p)
  if (!r.success || !hayAlmacen()) return leerPreferencias()
  localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(r.data))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_PREFERENCIAS))
  return r.data
}

/** IVA con el que arrancan los controles de cada producto. */
export function ivaPreferido(p: Preferencias = leerPreferencias()): ConfigIva {
  return { tasa: p.iva, incluido: p.ivaIncluido }
}

/** Tema efectivo: «sistema» sigue al teléfono o al navegador. */
export function temaEfectivo(p: Preferencias): 'claro' | 'oscuro' {
  if (p.apariencia !== 'sistema') return p.apariencia
  const oscuro = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
  return oscuro ? 'oscuro' : 'claro'
}

/** Aplica tema y tamaño de texto en <html> (data-theme, data-texto). */
export function aplicarPreferencias(p: Preferencias = leerPreferencias()): void {
  if (typeof document === 'undefined') return
  const raiz = document.documentElement
  raiz.dataset.theme = temaEfectivo(p) === 'oscuro' ? 'dark' : 'light'
  raiz.dataset.texto = p.textoGrande ? 'grande' : 'normal'
}

/**
 * Entrada: nada · Proceso: borra las claves rinde:* de este dispositivo salvo las preferencias
 * Salida: cuántas claves se borraron (lista, duelos de demo, marcas de visita).
 */
export function limpiarCacheLocal(): number {
  if (!hayAlmacen()) return 0
  const claves = Object.keys(localStorage).filter((k) => k.startsWith('rinde:') && k !== CLAVE_PREFERENCIAS)
  for (const k of claves) localStorage.removeItem(k)
  return claves.length
}
