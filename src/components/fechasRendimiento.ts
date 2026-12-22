import type { Datos } from './rendimiento'
import type { Par } from './afiliacion'

export type Fechas = { apertura: string; fin: string }
export const vacias: Fechas = { apertura: '', fin: '' }
const claveActual = 'rinde:fechas:v2:'
const claveAnterior = 'rinde:fechas:v1:'

function calendario(fecha: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return NaN
  const dia = new Date(fecha + 'T00:00:00Z')
  return Number.isFinite(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha ? dia.getTime() : NaN
}

export function hoyLocal(ahora = new Date()) {
  const mes = String(ahora.getMonth() + 1).padStart(2, '0')
  const dia = String(ahora.getDate()).padStart(2, '0')
  return `${ahora.getFullYear()}-${mes}-${dia}`
}

export function diasCompletos({ apertura, fin }: Fechas, hoy = hoyLocal()) {
  if (apertura > hoy || fin > hoy) return null
  const dias = (calendario(fin) - calendario(apertura)) / 86_400_000
  return dias > 0 ? dias : null
}

// El precio puede corregirse durante el seguimiento: no identifica al envase.
export function clavesFechas(cuenta: string | null, a: Datos, b: Datos, ajustes: Par) {
  const identidad = (p: Datos, lado: keyof Par) =>
    JSON.stringify([p.product_name?.trim(), p.quantity, ajustes[lado].unidad])
  const A = identidad(a, 'A')
  const B = identidad(b, 'B')
  const par = [A, B].sort()
  const clave = claveActual + JSON.stringify([cuenta, par])
  const guardar = cuenta !== null && A !== B && [a, b].every(p => p.product_name?.trim() && (p.quantity ?? 0) > 0)
  return {
    id: JSON.stringify([cuenta, A, B]),
    A: guardar ? clave + ':' + par.indexOf(A) : null,
    B: guardar ? clave + ':' + par.indexOf(B) : null,
  }
}

function decode(clave: string, prefijo: string) {
  const i = clave.lastIndexOf(':')
  const [cuenta, par] = JSON.parse(clave.slice(prefijo.length, i)) as [string, string[]]
  return { cuenta, par, lado: Number(clave.slice(i + 1)) }
}

function leerRegistro(almacen: Storage, clave: string): Fechas | null {
  try {
    const dato = JSON.parse(almacen.getItem(clave) ?? 'null')
    if (typeof dato?.apertura === 'string' && typeof dato.fin === 'string') return dato
  } catch { /* Un registro incompleto no invalida los demás. */ }
  return null
}

function recuperarAnterior(almacen: Storage, clave: string) {
  const actual = decode(clave, claveActual)
  const variantes = new Map<string, Fechas>()
  for (let i = 0; i < almacen.length; i++) {
    const anterior = almacen.key(i)
    if (!anterior?.startsWith(claveAnterior)) continue
    try {
      const viejo = decode(anterior, claveAnterior)
      if (viejo.cuenta !== actual.cuenta || viejo.par.length !== 2) continue
      const identidades = viejo.par.map(p => {
        const [nombre, , cantidad, unidad] = JSON.parse(p)
        return JSON.stringify([nombre, cantidad, unidad])
      })
      if (identidades[viejo.lado] !== actual.par[actual.lado]) continue
      if (JSON.stringify([...identidades].sort()) !== JSON.stringify(actual.par)) continue
      const fechas = leerRegistro(almacen, anterior)
      if (fechas) variantes.set(JSON.stringify([fechas.apertura, fechas.fin]), fechas)
    } catch { /* Un registro anterior dañado no invalida los demás. */ }
  }
  return variantes.size === 1 ? variantes.values().next().value ?? vacias : vacias
}

export function leerFechas(clave: string | null): Fechas {
  if (!clave) return vacias
  try {
    return leerRegistro(localStorage, clave) ?? recuperarAnterior(localStorage, clave)
  } catch { return vacias }
}
