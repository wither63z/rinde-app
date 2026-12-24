import { nuevoId } from '../lib/nuevoId'
import { duenoActual } from './duenoSesion'
import type { RepositorioRinde } from '../types/repositorio'
import { quitarDeCola } from './colaSincronizacion'

/**
 * Entrada: repositorio · Proceso: da a cada guardado su identificador y su dueño ANTES de enviarlo; el servidor, la copia
 * del teléfono y la cola comparten ese id, y repetir el envío no crea otra fila. Dos guardados de la persona
 * son dos ids. Al borrar algo, también se retiran su envío pendiente y su copia · Salida: repositorio con el mismo contrato.
 */
export function conIdentidad(repo: RepositorioRinde, alBorrar: (id: string) => Promise<unknown> = async () => {}): RepositorioRinde {
  const olvidar = async (id: string) => {
    quitarDeCola(id)
    await alBorrar(id)
  }
  return {
    ...repo,
    guardarEscaneo: (scan) => repo.guardarEscaneo({ ...scan, id: scan.id ?? nuevoId(), dueno: duenoActual() }),
    reportarAlerta: (alerta) => repo.reportarAlerta({ ...alerta, id: alerta.id ?? nuevoId(), dueno: duenoActual() }),
    async eliminarEscaneo(id) {
      await repo.eliminarEscaneo(id)
      await olvidar(id)
    },
    async eliminarAlertaPropia(id) {
      await repo.eliminarAlertaPropia(id)
      await olvidar(id)
    },
  }
}
