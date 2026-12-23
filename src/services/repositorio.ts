import { configuracionPublica } from './configPublica'
import type { NewScan, RepositorioRinde } from '../types/repositorio'
import { actualizarCodigosDesdeDuelo } from './codigosLocales'
import { registrarPreciosDeDuelo } from './historialPreciosLocal'
import { supabase } from './supabaseClient'
import { crearRepositorioMock } from './repositorioMock'
import { crearRepositorioSupabase } from './repositorioSupabase'
import { encolar, estaSincronizando, SinRedError } from './colaSincronizacion'

/**
 * Factory: elige mock o Supabase según VITE_USE_MOCK (por defecto mock si no hay claves).
 * Con Supabase, cualquier fallo de red cae automáticamente al mock para que la demo no se congele.
 */

const forzarMock = configuracionPublica.mock

/** Solo los fallos de red activan el respaldo; un rechazo de RLS o validación se propaga. */
export function esErrorDeRed(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  if (error instanceof TypeError) return true
  const mensaje = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? '')
  return /failed to fetch|network|fetch failed|load failed/i.test(mensaje)
}

/** Sin respaldo: borrar solo en este dispositivo parecería un borrado real, y el dato volvería al recuperar la red. */
const SIN_RESPALDO: ReadonlySet<keyof RepositorioRinde> = new Set(['eliminarEscaneo', 'eliminarAlertaPropia'])

/** Envuelve cada método: si el real falla por red, ejecuta el mismo método en el respaldo (salvo SIN_RESPALDO). */
export function conRespaldo(
  real: RepositorioRinde,
  respaldo: RepositorioRinde,
  alFallar?: (error: unknown, metodo: keyof RepositorioRinde, args: unknown[]) => void,
): RepositorioRinde {
  const envuelto = { nombre: real.nombre } as RepositorioRinde
  for (const clave of Object.keys(real) as (keyof RepositorioRinde)[]) {
    if (clave === 'nombre') continue
    const metodo = real[clave] as (...args: unknown[]) => Promise<unknown>
    const metodoRespaldo = respaldo[clave] as (...args: unknown[]) => Promise<unknown>
    ;(envuelto as unknown as Record<string, unknown>)[clave] = async (...args: unknown[]) => {
      try {
        return await metodo(...args)
      } catch (error) {
        if (!esErrorDeRed(error) || SIN_RESPALDO.has(clave)) throw error
        alFallar?.(error, clave, args)
        return metodoRespaldo(...args)
      }
    }
  }
  return envuelto
}

/** Sin red: al sincronizar se corta (sin respaldo); si no, el duelo o reporte queda en rinde:cola:v1. */
function encolarSinRed(error: unknown, metodo: keyof RepositorioRinde, args: unknown[]) {
  if (estaSincronizando()) throw new SinRedError()
  if (metodo === 'guardarEscaneo') encolar('escaneo', args[0])
  if (metodo === 'reportarAlerta') encolar('alerta', args[0])
  console.warn('[Rinde] usando respaldo offline', error)
}

/** En este dispositivo cada operación lee la copia vigente: así no se reinsertan datos ya eliminados. */
export function repositorioLocal(demo: boolean): RepositorioRinde {
  const abrir = () => crearRepositorioMock({ demo })
  return {
    nombre: 'mock',
    listarEscaneos: () => abrir().listarEscaneos(),
    guardarEscaneo: (scan) => abrir().guardarEscaneo(scan),
    eliminarEscaneo: (id) => abrir().eliminarEscaneo(id),
    listarAlertas: (filtros) => abrir().listarAlertas(filtros),
    reportarAlerta: (alerta) => abrir().reportarAlerta(alerta),
    eliminarAlertaPropia: (id) => abrir().eliminarAlertaPropia(id),
    verificarAlerta: (id) => abrir().verificarAlerta(id),
    subirFotoEtiqueta: (foto) => abrir().subirFotoEtiqueta(foto),
  }
}

let instancia: RepositorioRinde | null = null

export function obtenerRepositorio(): RepositorioRinde {
  if (instancia) return instancia
  const demo = forzarMock || !supabase
  const local = repositorioLocal(demo)
  const base =
    demo || !supabase
      ? local
      : conRespaldo(crearRepositorioSupabase(supabase), local, encolarSinRed)
  instancia = conCodigos(base)
  return instancia
}

/**
 * Cada duelo guardado refresca el último precio de sus códigos de barras (rinde:codigos:v1) y la memoria de precios.
 * Al subir la cola no se repite: ese precio ya se anotó el día en que se vio.
 */
export function conCodigos(repo: RepositorioRinde): RepositorioRinde {
  const guardar = repo.guardarEscaneo.bind(repo)
  return Object.assign(Object.create(repo) as RepositorioRinde, {
    nombre: repo.nombre,
    async guardarEscaneo(scan: NewScan) {
      const subida = estaSincronizando()
      const guardado = await guardar(scan)
      if (!subida) {
        actualizarCodigosDesdeDuelo(scan)
        registrarPreciosDeDuelo(scan)
      }
      return guardado
    },
  })
}
