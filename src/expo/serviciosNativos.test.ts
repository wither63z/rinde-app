import { describe, expect, it, vi } from 'vitest'
import type { PeticionNativa } from '../services/transporte'

const enviar = vi.fn(async (_url: string, _opts: RequestInit) => new Response('{}', { status: 201 }))
vi.mock('expo/fetch', () => ({ fetch: enviar }))
vi.mock('expo-haptics', () => ({}))
vi.mock('expo-image-picker', () => ({}))
vi.mock('../services/configPublica', () => ({ configuracionPublica: { supabaseUrl: 'https://rinde-pruebas.example' } }))
const { solicitarNativo } = await import('./serviciosNativos')

const foto: PeticionNativa = {
  url: 'https://rinde-pruebas.example/storage/v1/object/label-photos/cuenta_demo/12345678-1234-4321-9876-123456789abc.jpg',
  metodo: 'POST', cuerpo: null, cuerpoBase64: '/9j/2Q==',
  cabeceras: [['content-type', 'image/jpeg'], ['authorization', 'Bearer token-ficticio']],
}

describe('foto por el puente nativo', () => {
  it('envía la imagen como bytes al bucket privado', async () => {
    const respuesta = await solicitarNativo(foto)
    expect(respuesta.estado).toBe(201)
    expect(enviar).toHaveBeenLastCalledWith(foto.url, expect.objectContaining({
      body: Uint8Array.of(255, 216, 255, 217), redirect: 'error',
    }))
  })

  it('rechaza bytes hacia otro dominio, bucket o ruta', async () => {
    enviar.mockClear()
    for (const url of [
      foto.url.replace('rinde-pruebas.example', 'otra.example'),
      foto.url.replace('label-photos', 'publico'),
      foto.url.replace('/storage/v1/object/label-photos/', '/rest/v1/'),
    ]) {
      await expect(solicitarNativo({ ...foto, url })).rejects.toThrow('Destino de red ajeno')
    }
    expect(enviar).not.toHaveBeenCalled()
  })
})
