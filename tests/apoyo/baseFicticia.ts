/**
 * Supabase de mentira, en memoria y desechable, para pruebas unitarias y de navegador. Imita lo que la app
 * usa: insertar, leer y borrar, y la clave primaria que rechaza un id repetido (409, código 23505).
 */
type Fila = Record<string, unknown> & { id: string }
export interface Respuesta { status: number; json: unknown }

export function crearBaseFicticia() {
  const tablas: Record<string, Fila[]> = { scans: [], price_alerts: [] }
  let siguiente = 0

  /** Entrada: petición PostgREST · Proceso: cambia la tabla como lo haría la base · Salida: estado y JSON. */
  function responder(metodo: string, direccion: string, cuerpo: string | null): Respuesta {
    const url = new URL(direccion)
    const nombre = url.pathname.split('/').at(-1) ?? ''
    if (nombre === 'profiles') return { status: 201, json: null }
    if (nombre === 'usuario_actual') return { status: 200, json: 'ana_demo' }
    const filas = tablas[nombre]
    if (!filas) return { status: 404, json: { message: `Tabla desconocida: ${nombre}` } }
    const id = url.searchParams.get('id')?.replace(/^eq\./, '')
    const elegidas = filas.filter((f) => !id || f.id === id)
    if (metodo === 'GET') return { status: 200, json: elegidas }
    if (metodo === 'DELETE') {
      tablas[nombre] = filas.filter((f) => !elegidas.includes(f))
      return { status: 200, json: elegidas }
    }
    siguiente += 1
    const nueva: Fila = { id: `servidor-${siguiente}`, created_at: new Date().toISOString(), status: 'pendiente', reporter_id: 'ana_demo', ...JSON.parse(cuerpo ?? '{}') as object }
    if (filas.some((f) => f.id === nueva.id)) return { status: 409, json: { code: '23505', message: 'duplicate key value violates unique constraint' } }
    filas.unshift(nueva)
    return { status: 201, json: nueva }
  }

  return { responder, filas: (nombre: 'scans' | 'price_alerts') => tablas[nombre] ?? [] }
}
