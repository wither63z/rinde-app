import { conCodigos, obtenerRepositorio as obtenerBase } from '../../services/repositorio'
import { crearRepositorioMock } from '../../services/repositorioMock'
import type { RepositorioRinde } from '../../types/repositorio'

let instancia: RepositorioRinde | undefined

// En este dispositivo, cada operación lee la copia vigente: así no se reinsertan datos eliminados al volver a guardar.
function local(): RepositorioRinde {
  const abrir = () => crearRepositorioMock({ demo: true })
  return conCodigos({
    nombre: 'mock',
    listarEscaneos: () => abrir().listarEscaneos(),
    guardarEscaneo: scan => abrir().guardarEscaneo(scan),
    eliminarEscaneo: id => abrir().eliminarEscaneo(id),
    listarAlertas: filtros => abrir().listarAlertas(filtros),
    reportarAlerta: alerta => abrir().reportarAlerta(alerta),
    eliminarAlertaPropia: id => abrir().eliminarAlertaPropia(id),
    verificarAlerta: id => abrir().verificarAlerta(id),
    subirFotoEtiqueta: foto => abrir().subirFotoEtiqueta(foto),
  })
}

/** Con Supabase manda el servidor: los borrados se confirman con la fila afectada (ver repositorioSupabase.ts). */
export function obtenerRepositorio(): RepositorioRinde {
  if (instancia) return instancia
  const base = obtenerBase()
  instancia = base.nombre === 'mock' ? local() : base
  return instancia
}
