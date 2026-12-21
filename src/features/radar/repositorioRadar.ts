import { actualizarCodigosDesdeDuelo } from '../../services/codigosLocales'
import { obtenerRepositorio as obtenerBase } from '../../services/repositorio'
import { crearRepositorioMock } from '../../services/repositorioMock'
import { supabase } from '../../services/supabaseClient'
import type { RepositorioRinde } from '../../types/repositorio'

type Historial = RepositorioRinde & {
  quitar(id: string): Promise<void>
  retirar(id: string, usuario?: string): Promise<void>
}
const clave = 'rinde:mock:v1'
let instancia: Historial | undefined

/** Entrada: registro local · Proceso: comprobar estado antes de quitar · Salida: colección actualizada. */
function quitarLocal(id: string, tipo: 'scans' | 'alerts') {
  const estado: unknown = JSON.parse(localStorage.getItem(clave) ?? 'null')
  if (!estado || typeof estado !== 'object' || !('scans' in estado && 'alerts' in estado)) throw new Error()
  const filas = estado[tipo]
  if (!Array.isArray(filas)) throw new Error()
  const resto = filas.filter((fila: unknown) =>
    !fila || typeof fila !== 'object' || !('id' in fila) || fila.id !== id ||
    (tipo === 'alerts' && (!('status' in fila) || fila.status !== 'pendiente')))
  if (resto.length !== filas.length - 1) throw new Error()
  localStorage.setItem(clave, JSON.stringify({ ...estado, [tipo]: resto }))
}

// Cada operación lee la copia vigente para no reinsertar datos eliminados al volver a guardar.
function local(): Historial {
  const abrir = () => crearRepositorioMock({ demo: true })
  return {
    nombre: 'mock',
    listarEscaneos: () => abrir().listarEscaneos(),
    listarAlertas: filtros => abrir().listarAlertas(filtros),
    reportarAlerta: alerta => abrir().reportarAlerta(alerta),
    verificarAlerta: id => abrir().verificarAlerta(id),
    subirFotoEtiqueta: foto => abrir().subirFotoEtiqueta(foto),
    async guardarEscaneo(scan) {
      const resultado = await abrir().guardarEscaneo(scan)
      actualizarCodigosDesdeDuelo(scan)
      return resultado
    },
    async quitar(id) { quitarLocal(id, 'scans') },
    async retirar(id) { quitarLocal(id, 'alerts') },
  }
}

/** El servidor decide los permisos. No retirar de la pantalla sin confirmar la fila afectada. */
export function obtenerRepositorio(): Historial {
  if (instancia) return instancia
  const base = obtenerBase()
  instancia = base.nombre === 'mock' ? local() : Object.assign(Object.create(base) as RepositorioRinde, {
    async quitar(id: string) {
      if (!supabase) throw new Error()
      const { data, error } = await supabase.from('scans').delete().eq('id', id).select('id').single()
      if (error) throw error
      if (data?.id !== id) throw new Error('No se confirmó el borrado.')
    },
    async retirar(id: string, usuario?: string) {
      if (!supabase || !usuario) throw new Error()
      const { data, error } = await supabase.from('price_alerts').delete()
        .eq('id', id).eq('reporter_id', usuario).eq('status', 'pendiente').select('id').single()
      if (error) throw error
      if (data?.id !== id) throw new Error('No se confirmó el borrado.')
    },
  })
  return instancia
}
