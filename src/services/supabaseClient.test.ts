import { describe, expect, it, vi } from 'vitest'
import { crearClienteDatos } from './supabaseClient'

const preparar = (token: string | null) => {
  const enviar = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response('[{"id":"demo-1"}]', { status: 200, headers: { 'Content-Type': 'application/json' } }))
  return { enviar, db: crearClienteDatos('https://demo.example/', 'clave-publica-demo', async () => token, enviar) }
}
const peticion = (enviar: ReturnType<typeof preparar>['enviar']) => {
  const [url, init] = enviar.mock.calls[0] ?? []
  return { url: new URL(String(url)), cabeceras: new Headers(init?.headers), metodo: init?.method, cuerpo: init?.body }
}

describe('crearClienteDatos', () => {
  it('con sesión firma con el token de Clerk y la clave publicable va aparte', async () => {
    const { enviar, db } = preparar('token-demo')
    const { data, error } = await db.from('scans').select('*').order('created_at', { ascending: false })
    expect(error).toBeNull()
    expect(data).toEqual([{ id: 'demo-1' }])
    const p = peticion(enviar)
    expect(p.url.pathname).toBe('/rest/v1/scans')
    expect(p.url.searchParams.get('order')).toBe('created_at.desc')
    expect(p.cabeceras.get('authorization')).toBe('Bearer token-demo')
    expect(p.cabeceras.get('apikey')).toBe('clave-publica-demo')
  })

  it('sin sesión usa la clave publicable como Bearer', async () => {
    const { enviar, db } = preparar(null)
    await db.from('price_alerts').select('*').eq('status', 'verificado')
    expect(peticion(enviar).cabeceras.get('authorization')).toBe('Bearer clave-publica-demo')
  })

  it('el alta de perfil conserva el upsert idempotente', async () => {
    const { enviar, db } = preparar('token-demo')
    await db.from('profiles').upsert({ id: 'usuario-demo' }, { onConflict: 'id', ignoreDuplicates: true })
    const p = peticion(enviar)
    expect(p.metodo).toBe('POST')
    expect(p.url.searchParams.get('on_conflict')).toBe('id')
    expect(p.cabeceras.get('prefer')).toContain('resolution=ignore-duplicates')
    expect(p.cuerpo).toBe('{"id":"usuario-demo"}')
  })
})
