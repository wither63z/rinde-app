import { nuevoId } from '../lib/nuevoId'
import type { RepositorioRinde } from '../types/repositorio'
import { quitarDeCola } from './colaSincronizacion'

/**
 * Entrada: repositorio · Proceso: da a cada guardado su identificador ANTES de enviarlo; el servidor, la copia
 * del teléfono y la cola comparten ese id, y repetir el envío no crea otra fila. Dos guardados de la persona
 * son dos ids. Al borrar algo, también se retira su envío pendiente · Salida: repositorio con el mismo contrato.
 */
export function conIdentidad(repo: RepositorioRinde): RepositorioRinde {
  return {
    ...repo,
    guardarEscaneo: (scan) => repo.guardarEscaneo({ ...scan, id: scan.id ?? nuevoId() }),
    reportarAlerta: (alerta) => repo.reportarAlerta({ ...alerta, id: alerta.id ?? nuevoId() }),
    async eliminarEscaneo(id) {
      await repo.eliminarEscaneo(id)
      quitarDeCola(id)
    },
    async eliminarAlertaPropia(id) {
      await repo.eliminarAlertaPropia(id)
      quitarDeCola(id)
    },
  }
}
