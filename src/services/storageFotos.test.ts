import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const config = { supabaseUrl: 'https://demo.test/', supabaseAnon: 'clave-ficticia', mock: false }
const enviar = vi.fn()
const preparar = vi.fn()
vi.mock('./configPublica', () => ({ configuracionPublica: config }))
vi.mock('./transporte', () => ({ fetchRinde: (...a: unknown[]) => enviar(...a) }))
vi.mock('../lib/fotoEvidencia', () => ({ prepararFotoEvidencia: (f: Blob) => preparar(f) }))
const { MAX_FOTO_BYTES, motivoRechazo, subirFotoAStorage } = await import('./storageFotos')
const { registrarToken } = await import('./tokenSesion')
const { conRespaldo } = await import('./repositorio')
const { crearRepositorioMock } = await import('./repositorioMock')
const { crearRepositorioSupabase } = await import('./repositorioSupabase')

const foto = new Blob(['jpeg ficticio'], { type: 'image/jpeg' })
const tokenDe = (sub: string) => `x.${btoa(JSON.stringify({ sub }))}.x`
const UUID = '[0-9a-f]{8}-[0-9a-f-]{27}'

beforeEach(() => {
  enviar.mockResolvedValue(new Response('{}', { status: 200 }))
  registrarToken(async () => tokenDe('user_demo'))
})
afterEach(() => { vi.resetAllMocks(); registrarToken(null) })

describe('subirFotoAStorage', () => {
  it('sube a la carpeta de la cuenta con clave y token', async () => {
    const ruta = await subirFotoAStorage(foto)
    expect(ruta).toMatch(new RegExp(`^user_demo/${UUID}\\.jpg$`))
    const [url, init] = enviar.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(`https://demo.test/storage/v1/object/label-photos/${ruta}`)
    expect(init).toMatchObject({ method: 'POST', body: foto })
    expect(init.headers).toEqual({ apikey: 'clave-ficticia', Authorization: `Bearer ${tokenDe('user_demo')}`, 'Content-Type': 'image/jpeg' })
  })

  it('rechaza otro tipo, un archivo vacío o de más de 2 MB sin usar la red', async () => {
    await expect(subirFotoAStorage(new Blob(['x'], { type: 'application/pdf' }))).rejects.toThrow('JPEG, PNG o WebP')
    await expect(subirFotoAStorage(new Blob([], { type: 'image/png' }))).rejects.toThrow('vacía')
    await expect(subirFotoAStorage(new Blob([new Uint8Array(MAX_FOTO_BYTES + 1)], { type: 'image/webp' }))).rejects.toThrow('2 MB')
    expect(motivoRechazo(new Blob([new Uint8Array(MAX_FOTO_BYTES)], { type: 'image/webp' }))).toBeNull()
    expect(enviar).not.toHaveBeenCalled()
  })

  it.each([null, 'token-roto', tokenDe('../otra')])('sin una sesión válida no envía nada (%s)', async (token) => {
    registrarToken(async () => token)
    await expect(subirFotoAStorage(foto)).rejects.toThrow('Inicia sesión')
    expect(enviar).not.toHaveBeenCalled()
  })

  it('traduce el rechazo de permisos y deja pasar los fallos de red', async () => {
    enviar.mockResolvedValueOnce(new Response('{}', { status: 403 }))
    await expect(subirFotoAStorage(foto)).rejects.toThrow('no tiene permiso')
    enviar.mockResolvedValueOnce(new Response('', { status: 503 }))
    await expect(subirFotoAStorage(foto)).rejects.toThrow('network')
  })
})

describe('subirFotoEtiqueta', () => {
  const remoto = crearRepositorioSupabase({} as SupabaseClient)
  const local = crearRepositorioMock({ persistir: false })

  it('envía la foto preparada, nunca el original con sus metadatos', async () => {
    const original = new Blob(['con ubicación ficticia'], { type: 'image/jpeg' })
    preparar.mockResolvedValue(foto)
    await remoto.subirFotoEtiqueta(original)
    expect(preparar).toHaveBeenCalledWith(original)
    expect(enviar.mock.calls[0]?.[1]).toMatchObject({ body: foto })
  })

  it('el mock devuelve una ruta ficticia', async () => {
    await expect(local.subirFotoEtiqueta(foto)).resolves.toMatch(new RegExp(`^mock/${UUID}\\.jpg$`))
  })

  it('sin red falla: una ruta ficticia no debe acabar en una comparación real', async () => {
    preparar.mockResolvedValue(foto)
    enviar.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(conRespaldo(remoto, local).subirFotoEtiqueta(foto)).rejects.toThrow('Failed to fetch')
  })
})
