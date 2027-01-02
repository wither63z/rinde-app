import { configuracionPublica } from './configPublica'
import type { NewScan, RepositorioRinde } from '../types/repositorio'
import { actualizarCodigosDesdeDuelo } from './codigosLocales'
import { registrarPreciosDeDuelo } from './historialPreciosLocal'
import { supabase } from './supabaseClient'
import { claveLocal, crearRepositorioMock } from './repositorioMock'
import { crearRepositorioSupabase } from './repositorioSupabase'
import { encolar } from './colaSincronizacion'
import { duenoActual, esInvitado } from './duenoSesion'
import { esErrorDeRed } from './errorRed'
import { conIdentidad } from './identidadEnvios'

/**
 * Factory: elige mock o Supabase según VITE_USE_MOCK (por defecto mock si no hay claves).
 * Con Supabase, cualquier fallo de red cae automáticamente al mock para que la demo no se congele.
 */

const forzarMock = configuracionPublica.mock

/** Sin respaldo: borrar solo en este dispositivo parecería un borrado real, y el dato volvería al recuperar la red. Una foto sin subir no tiene ruta real. */
const SIN_RESPALDO: ReadonlySet<keyof RepositorioRinde> = new Set(['eliminarEscaneo', 'eliminarAlertaPropia', 'subirFotoEtiqueta'])

/**
 * Envuelve cada método: si el real falla por red, ejecuta el mismo método en el respaldo (salvo SIN_RESPALDO).
 * Si el respaldo es una función, se elige al empezar cada pedido: así responde la copia de quien pidió,
 * aunque la sesión cambie mientras se espera a la red.
 */
export function conRespaldo(
  real: RepositorioRinde,
  respaldo: RepositorioRinde | (() => RepositorioRinde),
  alFallar?: (error: unknown, metodo: keyof RepositorioRinde, args: unknown[]) => void,
): RepositorioRinde {
  const envuelto = { nombre: real.nombre } as RepositorioRinde
  for (const clave of Object.keys(real) as (keyof RepositorioRinde)[]) {
    if (clave === 'nombre') continue
    const metodo = real[clave] as (...args: unknown[]) => Promise<unknown>
    ;(envuelto as unknown as Record<string, unknown>)[clave] = async (...args: unknown[]) => {
      const elegido = typeof respaldo === 'function' ? respaldo() : respaldo
      const metodoRespaldo = elegido[clave] as (...args: unknown[]) => Promise<unknown>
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

/** Sin red, el duelo o reporte queda en rinde:cola:v1 con el mismo id que la copia del teléfono. */
function encolarSinRed(error: unknown, metodo: keyof RepositorioRinde, args: unknown[]) {
  // El dueño es quien guardó, aunque la sesión haya cambiado mientras se esperaba la respuesta.
  const dueno = (args[0] as { dueno?: string | null } | undefined)?.dueno
  if (metodo === 'guardarEscaneo') encolar('escaneo', args[0], dueno)
  if (metodo === 'reportarAlerta') encolar('alerta', args[0], dueno)
  console.warn('[Rinde] usando respaldo offline', error)
}

/**
 * En este dispositivo cada operación lee la copia vigente: así no se reinsertan datos ya eliminados.
 * Con `duenoFijo`, lo que no dice de quién es se lee en la copia de esa cuenta y no en la de la sesión actual.
 */
export function repositorioLocal(demo: boolean, duenoFijo?: string | null): RepositorioRinde {
  const abrir = (dueno?: string | null) => crearRepositorioMock({ demo, clave: claveLocal(dueno === undefined ? duenoFijo : dueno) })
  return {
    nombre: 'mock',
    listarEscaneos: () => abrir().listarEscaneos(),
    guardarEscaneo: ({ dueno, ...scan }) => abrir(dueno).guardarEscaneo(scan),
    eliminarEscaneo: (id) => abrir().eliminarEscaneo(id),
    listarAlertas: (filtros) => abrir().listarAlertas(filtros),
    reportarAlerta: ({ dueno, ...alerta }) => abrir(dueno).reportarAlerta(alerta),
    eliminarAlertaPropia: (id) => abrir().eliminarAlertaPropia(id),
    verificarAlerta: (id) => abrir().verificarAlerta(id),
    subirFotoEtiqueta: (foto) => abrir().subirFotoEtiqueta(foto),
  }
}

/** Sin cuenta, el historial vive en el teléfono: el servidor no acepta comparaciones sin autor. Publicar en el Radar sí la pide. */
function conHistorialDeInvitado(real: RepositorioRinde, local: RepositorioRinde): RepositorioRinde {
  const elegir = () => (esInvitado() ? local : real)
  return {
    ...real,
    listarEscaneos: () => elegir().listarEscaneos(),
    guardarEscaneo: (scan) => elegir().guardarEscaneo(scan),
    eliminarEscaneo: (id) => elegir().eliminarEscaneo(id),
  }
}

let instancia: RepositorioRinde | null = null

/** Para las pantallas: guarda en el teléfono y en la cola si no hay red. */
export function obtenerRepositorio(): RepositorioRinde {
  if (instancia) return instancia
  const demo = forzarMock || !supabase
  const local = repositorioLocal(demo)
  const base =
    demo || !supabase
      ? local
      : conHistorialDeInvitado(conRespaldo(crearRepositorioSupabase(supabase), () => repositorioLocal(demo, duenoActual()), encolarSinRed), local)
  // Con servidor, lo borrado allá también sale de la copia del teléfono (si no estaba, no pasa nada).
  const olvidarCopia = (id: string) => Promise.allSettled([local.eliminarEscaneo(id), local.eliminarAlertaPropia(id)])
  instancia = conCodigos(conIdentidad(base, base === local ? undefined : olvidarCopia))
  return instancia
}

/** Para subir la cola: sin respaldo (un fallo deja el envío pendiente) y sin volver a anotar precios de otro día. */
export const repositorioParaSubir = (): RepositorioRinde =>
  forzarMock || !supabase ? repositorioLocal(true) : crearRepositorioSupabase(supabase)

/** Cada duelo guardado refresca el último precio de sus códigos de barras (rinde:codigos:v1) y la memoria de precios. */
export function conCodigos(repo: RepositorioRinde): RepositorioRinde {
  return {
    ...repo,
    async guardarEscaneo(scan: NewScan) {
      const guardado = await repo.guardarEscaneo(scan)
      actualizarCodigosDesdeDuelo(scan)
      registrarPreciosDeDuelo(scan)
      return guardado
    },
  }
}
