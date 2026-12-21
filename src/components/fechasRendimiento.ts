import type { Datos } from './rendimiento'
import type { Par } from './afiliacion'

export type Fechas = { apertura: string; fin: string }
export const vacias: Fechas = { apertura: '', fin: '' }

function calendario(fecha: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return NaN
  const dia = new Date(fecha + 'T00:00:00Z')
  return Number.isFinite(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha ? dia.getTime() : NaN
}

export function diasCompletos({ apertura, fin }: Fechas) {
  const dias = (calendario(fin) - calendario(apertura)) / 86_400_000
  return dias > 0 ? dias : null
}

// Guardar solo en el perfil local. Una comparación invertida conserva cada fecha con su producto.
export function clavesFechas(cuenta: string | null, a: Datos, b: Datos, ajustes: Par) {
  const identidad = (p: Datos, lado: keyof Par) =>
    JSON.stringify([p.product_name?.trim(), p.price, p.quantity, ajustes[lado].unidad])
  const A = identidad(a, 'A')
  const B = identidad(b, 'B')
  const par = [A, B].sort()
  const clave = 'rinde:fechas:v1:' + JSON.stringify([cuenta, par])
  const guardar = cuenta !== null && A !== B && [a, b].every(p => p.product_name?.trim() && (p.price ?? 0) > 0)
  return {
    id: JSON.stringify([cuenta, A, B]),
    A: guardar ? clave + ':' + par.indexOf(A) : null,
    B: guardar ? clave + ':' + par.indexOf(B) : null,
  }
}

export function leerFechas(clave: string | null): Fechas {
  if (!clave) return vacias
  try {
    const dato = JSON.parse(localStorage.getItem(clave) ?? 'null')
    if (typeof dato?.apertura === 'string' && typeof dato.fin === 'string') return dato
  } catch { /* Almacenamiento bloqueado o borrador dañado. */ }
  return vacias
}
