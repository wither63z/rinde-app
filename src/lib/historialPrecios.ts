import type { Unit } from '../schemas/rinde.schemas'
import { MAX_PRODUCTOS_HISTORIAL, MAX_PUNTOS_HISTORIAL, type HistorialProducto, type PuntoPrecio } from '../schemas/historialPrecios.schemas'
import { normalizeText } from './textoNormal'

export interface PrecioVisto {
  nombre: string
  unidad: Unit
  precio: number
  cantidad: number
  local?: string
  ciudad?: string
}

export interface ResumenPrecios {
  minimo: number
  promedio: number
  maximo: number
  /** Cuántos precios respaldan el resumen: con uno o dos conviene decirlo en pantalla. */
  puntos: number
}

export type ClasificacionPrecio = 'minimo_historico' | 'bajo_promedio' | 'normal' | 'caro'

export interface EvaluacionPrecio extends ResumenPrecios {
  clasificacion: ClasificacionPrecio
  /** Frente al promedio: −10 = 10 % más barato que de costumbre. */
  variacionPorcentaje: number
}

/** Hasta 5 % por encima o por debajo del promedio se considera el precio de siempre. */
export const MARGEN_NORMAL = 5
/** Evita que 0,1 + 0,2 cuente como un precio distinto de 0,3. */
const IGUAL = 1e-9

const positivo = (n: number) => Number.isFinite(n) && n > 0
const clave = (nombre: string, unidad: Unit) => `${unidad}|${normalizeText(nombre)}`
const claveDe = (h: HistorialProducto) => `${h.unidad}|${h.nombreNormalizado}`
const limpio = (texto: string | undefined) => texto?.trim() || undefined

/** Mismo precio, contenido y lugar el mismo día: es la misma visita (p. ej. leer el código y luego guardar el duelo). */
function mismaVisita(a: PuntoPrecio, b: PuntoPrecio): boolean {
  return a.precio === b.precio && a.cantidad === b.cantidad && a.fecha.slice(0, 10) === b.fecha.slice(0, 10)
    && normalizeText(a.local ?? '') === normalizeText(b.local ?? '') && normalizeText(a.ciudad ?? '') === normalizeText(b.ciudad ?? '')
}

/** Entrada: historial, nombre y unidad · Salida: el producto guardado (sin tildes ni mayúsculas), o null. */
export function buscarHistorial(historial: readonly HistorialProducto[], nombre: string, unidad: Unit): HistorialProducto | null {
  const buscada = clave(nombre, unidad)
  return historial.find((h) => claveDe(h) === buscada) ?? null
}

/**
 * Entrada: historial, precio visto y momento · Proceso: calcula el costo por unidad y lo añade al producto; un dato no válido se ignora
 * Salida: historial nuevo con ese producto al frente, sus 12 últimos precios y un máximo de 300 productos
 */
export function agregarPrecio(historial: readonly HistorialProducto[], visto: PrecioVisto, ahora: Date): HistorialProducto[] {
  const nombre = visto.nombre.trim()
  if (!nombre || !positivo(visto.precio) || !positivo(visto.cantidad)) return [...historial]
  const local = limpio(visto.local)
  const ciudad = limpio(visto.ciudad)
  const punto: PuntoPrecio = {
    precioUnitario: visto.precio / visto.cantidad, precio: visto.precio, cantidad: visto.cantidad,
    ...(local && { local }), ...(ciudad && { ciudad }), fecha: ahora.toISOString(),
  }
  const previo = buscarHistorial(historial, nombre, visto.unidad)
  const puntos = [...(previo?.puntos ?? []).filter((p) => !mismaVisita(p, punto)), punto]
    .sort((a, b) => Date.parse(a.fecha) - Date.parse(b.fecha)).slice(-MAX_PUNTOS_HISTORIAL)
  const actualizado: HistorialProducto = { nombreNormalizado: normalizeText(nombre), nombre, unidad: visto.unidad, puntos }
  return [actualizado, ...historial.filter((h) => h !== previo)].slice(0, MAX_PRODUCTOS_HISTORIAL)
}

/** Entrada: precios guardados · Salida: mínimo, promedio y máximo por unidad, o null si no hay ninguno. */
export function resumirPrecios(puntos: readonly PuntoPrecio[]): ResumenPrecios | null {
  const valores = puntos.map((p) => p.precioUnitario).filter(positivo)
  if (!valores.length) return null
  return {
    minimo: Math.min(...valores), maximo: Math.max(...valores), puntos: valores.length,
    promedio: valores.reduce((suma, v) => suma + v, 0) / valores.length,
  }
}

/**
 * Entrada: costo por unidad de hoy y precios ANTERIORES (sin el de hoy) · Proceso: lo compara con el mínimo y el promedio
 * Salida: clasificación y variación; null si no hay con qué comparar.
 * «Mínimo histórico» exige estar por debajo del promedio: un precio que nunca cambió es normal, no una ganga.
 */
export function clasificarPrecio(precioUnitario: number, anteriores: readonly PuntoPrecio[]): EvaluacionPrecio | null {
  const resumen = resumirPrecios(anteriores)
  if (!resumen || !positivo(precioUnitario)) return null
  const variacionPorcentaje = ((precioUnitario - resumen.promedio) / resumen.promedio) * 100
  const masBarato = precioUnitario < resumen.promedio * (1 - IGUAL)
  const clasificacion: ClasificacionPrecio =
    masBarato && precioUnitario <= resumen.minimo * (1 + IGUAL) ? 'minimo_historico'
      : variacionPorcentaje < -MARGEN_NORMAL ? 'bajo_promedio'
        : variacionPorcentaje > MARGEN_NORMAL ? 'caro' : 'normal'
  return { ...resumen, clasificacion, variacionPorcentaje }
}
