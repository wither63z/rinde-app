import { afterEach, expect, it, vi } from 'vitest'
import { obtenerRepositorio } from './repositorioRadar'

vi.mock('../../services/configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://historial.example', supabaseAnon: 'prueba-ficticia' },
}))

afterEach(() => vi.unstubAllGlobals())

it('elimina únicamente el id elegido y pide confirmación a Supabase', async () => {
  const peticiones: Request[] = []
  vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
    peticiones.push(new Request(url, init))
    return Response.json([{ id: 'duelo-ficticio' }])
  })
  await obtenerRepositorio().eliminarEscaneo('duelo-ficticio')
  expect(peticiones).toHaveLength(1)
  const peticion = peticiones[0]
  if (!peticion) throw new Error('No se envió la solicitud')
  expect(peticion.method).toBe('DELETE')
  const url = new URL(peticion.url)
  expect(url.pathname).toBe('/rest/v1/scans')
  expect(url.searchParams.get('id')).toBe('eq.duelo-ficticio')
  expect(url.searchParams.get('select')).toBe('id')
})

it('un rechazo de permisos no se convierte en un borrado local', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ message: 'Sin permiso', code: '42501' }, { status: 403 }))
  await expect(obtenerRepositorio().eliminarEscaneo('duelo-ficticio')).rejects.toMatchObject({ code: '42501' })
})

it('no anuncia éxito si el servidor no borró ninguna fila', async () => {
  vi.stubGlobal('fetch', async () => Response.json([]))
  await expect(obtenerRepositorio().eliminarEscaneo('duelo-ficticio')).rejects.toThrow('no encontrada')
})

it('exige sesión, propietario, estado pendiente e id al retirar un reporte', async () => {
  const peticiones: Request[] = []
  let usuario: string | null = null
  vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
    const peticion = new Request(url, init)
    if (peticion.url.includes('/rpc/usuario_actual')) return Response.json(usuario)
    peticiones.push(peticion)
    return Response.json([{ id: 'reporte-ficticio' }])
  })
  await expect(obtenerRepositorio().eliminarAlertaPropia('reporte-ficticio')).rejects.toThrow('Inicia sesión')
  expect(peticiones).toHaveLength(0)
  usuario = 'usuario-ficticio'
  await obtenerRepositorio().eliminarAlertaPropia('reporte-ficticio')
  const peticion = peticiones[0]
  if (!peticion) throw new Error('Falta la petición')
  const url = new URL(peticion.url)
  expect(peticion.method).toBe('DELETE')
  expect(url.pathname).toBe('/rest/v1/price_alerts')
  expect(url.searchParams.get('id')).toBe('eq.reporte-ficticio')
  expect(url.searchParams.get('reporter_id')).toBe('eq.usuario-ficticio')
  expect(url.searchParams.get('status')).toBe('eq.pendiente')
})
