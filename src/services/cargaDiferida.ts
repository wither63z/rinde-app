/** El archivo de una pantalla no se pudo descargar (sin red, o la web se actualizó y ya no existe). */
export class CargaError extends Error {
  constructor(causa: unknown) {
    super('No se pudo descargar una parte de la app', { cause: causa })
    this.name = 'CargaError'
  }
}

/** Entrada: import() de una pantalla · Salida: la misma carga, con un error reconocible si falla. */
export const conCargaError = <T,>(cargar: () => Promise<T>) => () =>
  cargar().catch((causa: unknown): never => { throw new CargaError(causa) })
