import { leerCantidadTexto, normalizarCantidad } from '../lib/cantidadNeta'
import { CAMPOS_OFF, fichaOffSchema, respuestaOffSchema, type FichaOff, type ProductoOff } from '../schemas/openFoodFacts.schemas'
import { fichaOffEnCache, guardarFichaOff } from './cacheFichasOff'
import { anotarAhorroRed } from './registroSalud'
import { fetchRinde } from './transporte'

export const ORIGEN_OFF = 'https://world.openfoodfacts.org'
export const ESPERA_OFF_MS = 4000

/** Entrada: dígitos del código · Salida: URL de lectura (solo los campos de nombre y cantidad). */
export function urlOpenFoodFacts(codigo: string): string {
  return `${ORIGEN_OFF}/api/v2/product/${encodeURIComponent(codigo)}.json?fields=${CAMPOS_OFF}`
}

/** Nombre preferido: español; si no, el general con la marca delante cuando no la incluye. */
function nombreDe(p: ProductoOff): string | null {
  if (p.product_name_es) return p.product_name_es
  if (!p.product_name) return null
  const marca = p.brands?.split(',')[0]?.trim()
  return marca && !p.product_name.toLowerCase().includes(marca.toLowerCase()) ? `${marca} ${p.product_name}` : p.product_name
}

/** Entrada: producto ya validado · Salida: ficha de Rinde o null si falta nombre o cantidad convertible. */
export function fichaDesdeProducto(p: ProductoOff): FichaOff | null {
  const nombre = nombreDe(p)
  const cantidad = normalizarCantidad(p.product_quantity, p.product_quantity_unit) ?? leerCantidadTexto(p.quantity)
  if (!nombre || !cantidad) return null
  const ficha = fichaOffSchema.safeParse({ nombre: nombre.slice(0, 120), ...cantidad })
  return ficha.success ? ficha.data : null
}

/**
 * Entrada: código EAN/UPC/GTIN · Proceso: ficha guardada (30 días) o GET a Open Food Facts con límite de 4 s
 * Salida: nombre y cantidad neta, o null en silencio (sin red, 404, lento, datos incompletos).
 */
export async function buscarEnOpenFoodFacts(codigo: string, espera = ESPERA_OFF_MS): Promise<FichaOff | null> {
  if (!/^\d{8,14}$/.test(codigo)) return null
  const guardada = fichaOffEnCache(codigo)
  if (guardada) {
    anotarAhorroRed('fichas')
    return guardada
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null
  const control = new AbortController()
  const reloj = setTimeout(() => control.abort(), espera)
  try {
    const r = await fetchRinde(urlOpenFoodFacts(codigo), { method: 'GET', signal: control.signal })
    if (!r.ok) return null
    const datos = respuestaOffSchema.safeParse(await r.json())
    const ficha = datos.success && datos.data.status === 1 && datos.data.product ? fichaDesdeProducto(datos.data.product) : null
    if (ficha) guardarFichaOff(codigo, ficha)
    return ficha
  } catch {
    return null
  } finally {
    clearTimeout(reloj)
  }
}
