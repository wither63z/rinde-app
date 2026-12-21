import { actualizarCodigosDesdeDuelo } from '../services/codigosLocales'
import { obtenerRepositorio as obtenerBase } from '../services/repositorio'
import { crearRepositorioMock } from '../services/repositorioMock'
import { supabase } from '../services/supabaseClient'
import type { RepositorioRinde } from '../types/repositorio'

type ConHistorial = RepositorioRinde & { borrarEscaneo(id: string): Promise<void> }
const CLAVE = 'rinde:mock:v1'
let instancia: ConHistorial | undefined

/** Entrada: id del duelo · Proceso: retirar solo ese registro · Salida: historial local persistido. */
function borrarLocal(id: string) {
  const estado: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
  if (!estado || typeof estado !== 'object' || !('scans' in estado) || !Array.isArray(estado.scans)) {
    throw new Error('No se pudo leer el historial.')
  }
  const scans = estado.scans.filter((fila: unknown) =>
    !fila || typeof fila !== 'object' || !('id' in fila) || fila.id !== id)
  localStorage.setItem(CLAVE, JSON.stringify({ ...estado, scans }))
}

/** El mock mantiene una copia en memoria. Renovarla al borrar impide que otra escritura restaure el duelo. */
function conHistorialLocal(base: RepositorioRinde): ConHistorial {
  let actual = base
  return {
    nombre: 'mock',
    listarEscaneos: () => actual.listarEscaneos(),
    listarAlertas: filtros => actual.listarAlertas(filtros),
    reportarAlerta: alerta => actual.reportarAlerta(alerta),
    verificarAlerta: id => actual.verificarAlerta(id),
    subirFotoEtiqueta: foto => actual.subirFotoEtiqueta(foto),
    async guardarEscaneo(scan) {
      const resultado = await actual.guardarEscaneo(scan)
      if (actual !== base) actualizarCodigosDesdeDuelo(scan)
      return resultado
    },
    async borrarEscaneo(id) {
      borrarLocal(id)
      actual = crearRepositorioMock({ demo: true })
    },
  }
}

/** Mantiene el repositorio de v2. El borrado remoto requiere una fila propia confirmada por RLS. */
export function obtenerRepositorio(): ConHistorial {
  if (instancia) return instancia
  const base = obtenerBase()
  instancia = base.nombre === 'mock' ? conHistorialLocal(base) : Object.assign(Object.create(base) as RepositorioRinde, {
    async borrarEscaneo(id: string) {
      if (!supabase) throw new Error('Falta la conexión al historial.')
      const { data, error } = await supabase.from('scans').delete().eq('id', id).select('id').single()
      if (error) throw error
      if (data?.id !== id) throw new Error('No se confirmó el borrado.')
    },
  })
  return instancia
}
