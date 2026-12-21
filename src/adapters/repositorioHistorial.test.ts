import { afterEach, expect, it, vi } from 'vitest'
import { obtenerRepositorio } from './repositorioHistorial'

vi.mock('../services/configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://historial.example', supabaseAnon: 'prueba-ficticia' },
}))

afterEach(() => vi.unstubAllGlobals())

it('elimina únicamente el id elegido y pide confirmación a Supabase', async () => {
  const peticiones: Request[] = []
  vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
    peticiones.push(new Request(url, init))
    return Response.json({ id: 'duelo-ficticio' })
  })
  await obtenerRepositorio().borrarEscaneo('duelo-ficticio')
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
  await expect(obtenerRepositorio().borrarEscaneo('duelo-ficticio')).rejects.toMatchObject({ code: '42501' })
})

it('no anuncia éxito si no se confirma el id solicitado', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ id: 'otro-duelo-ficticio' }))
  await expect(obtenerRepositorio().borrarEscaneo('duelo-ficticio')).rejects.toThrow('No se confirmó')
})
