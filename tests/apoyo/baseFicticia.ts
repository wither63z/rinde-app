/**
 * Supabase de mentira, en memoria y desechable, para pruebas unitarias y de navegador. Imita lo que la app
 * usa: insertar, leer y borrar; la clave primaria que rechaza un id repetido (409, código 23505) y RLS: cada
 * persona solo escribe a su nombre y solo ve sus comparaciones (42501 si no).
 */
type Fila = Record<string, unknown> & { id: string }
export interface Respuesta { status: number; json: unknown }

export function crearBaseFicticia() {
  const tablas: Record<string, Fila[]> = { scans: [], price_alerts: [] }
  let siguiente = 0

  /** Entrada: petición PostgREST y quién la firma (null = invitado) · Proceso: cambia la tabla como lo haría la base · Salida: estado y JSON. */
  function responder(metodo: string, direccion: string, cuerpo: string | null, quien: string | null = 'ana_demo'): Respuesta {
    const url = new URL(direccion)
    const nombre = url.pathname.split('/').at(-1) ?? ''
    const sinPermiso = { status: quien ? 403 : 401, json: { code: '42501', message: 'new row violates row-level security policy' } }
    if (nombre === 'profiles') return quien ? { status: 201, json: null } : sinPermiso
    if (nombre === 'usuario_actual') return { status: 200, json: quien }
    const filas = tablas[nombre]
    const autor = nombre === 'scans' ? 'user_id' : 'reporter_id'
    if (!filas) return { status: 404, json: { message: `Tabla desconocida: ${nombre}` } }
    const id = url.searchParams.get('id')?.replace(/^eq\./, '')
    const elegidas = filas.filter((f) => (!id || f.id === id) && (f[autor] === quien || (metodo === 'GET' && f.status === 'verificado')))
    if (metodo === 'GET') return { status: 200, json: elegidas }
    if (metodo === 'DELETE') {
      tablas[nombre] = filas.filter((f) => !elegidas.includes(f))
      return { status: 200, json: elegidas }
    }
    siguiente += 1
    const nueva: Fila = { id: `servidor-${siguiente}`, created_at: new Date().toISOString(), status: 'pendiente', [autor]: quien, ...JSON.parse(cuerpo ?? '{}') as object }
    if (!quien || nueva[autor] !== quien) return sinPermiso
    if (filas.some((f) => f.id === nueva.id)) return { status: 409, json: { code: '23505', message: 'duplicate key value violates unique constraint' } }
    filas.unshift(nueva)
    return { status: 201, json: nueva }
  }

  return { responder, filas: (nombre: 'scans' | 'price_alerts') => tablas[nombre] ?? [] }
}
