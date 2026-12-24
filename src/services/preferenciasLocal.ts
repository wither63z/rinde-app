import { PREFERENCIAS_INICIALES, preferenciasSchema, type Preferencias } from '../schemas/preferencias.schemas'
import type { ConfigIva } from '../lib/promosIva'
import { CLAVE_COLA } from './colaSincronizacion'
import { claveRespaldo } from './almacenLocal'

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

/** Una cola vieja o ilegible puede contener envíos de otra cuenta. No la interpretamos ni la borramos. */
function colaNoVacia(clave: string): boolean {
  const crudo = localStorage.getItem(clave)
  if (crudo === null) return false
  try {
    const datos: unknown = JSON.parse(crudo)
    return !Array.isArray(datos) || datos.length > 0
  } catch {
    return true
  }
}

/**
 * Entrada: nada · Proceso: protege la cola de todas las cuentas antes de borrar las claves rinde:* salvo las preferencias
 * Salida: cuántas claves se borraron (lista, duelos de demo, marcas de visita).
 */
export function limpiarCacheLocal(): number {
  if (!hayAlmacen()) return 0
  if (colaNoVacia(CLAVE_COLA) || colaNoVacia(claveRespaldo(CLAVE_COLA))) {
    throw new Error('No se borró nada. Hay datos pendientes de enviar o recuperar en este dispositivo. Si son de una cuenta, entra con ella y espera a que se envíen.')
  }
  const claves = Object.keys(localStorage).filter((k) => k.startsWith('rinde:') && k !== CLAVE_PREFERENCIAS)
  for (const k of claves) localStorage.removeItem(k)
  return claves.length
}
