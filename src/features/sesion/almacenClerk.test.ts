import { describe, expect, it, vi } from 'vitest'
import { crearAlmacenClerk, type Hueco } from './almacenClerk'

const hueco = { tipo: 'UserButton', nodo: {} as HTMLElement, props: {} } satisfies Hueco

describe('almacenClerk', () => {
  it('empieza sin pedir Clerk y publicar un hueco lo activa', () => {
    const a = crearAlmacenClerk()
    expect(a.leer().activo).toBe(false)
    a.poner('h1', hueco)
    expect(a.leer().activo).toBe(true)
    expect(a.leer().huecos.get('h1')).toEqual(hueco)
  })
  it('quitar el hueco no desactiva Clerk (la sesión sigue viva)', () => {
    const a = crearAlmacenClerk()
    a.poner('h1', hueco)
    a.quitar('h1')
    expect(a.leer()).toMatchObject({ activo: true, fallo: false })
    expect(a.leer().huecos.size).toBe(0)
  })
  it('avisa solo cuando algo cambia y deja de avisar al cancelar', () => {
    const a = crearAlmacenClerk()
    const avisar = vi.fn()
    const cancelar = a.suscribir(avisar)
    a.poner('h1', hueco)
    a.quitar('no-existe')
    expect(avisar).toHaveBeenCalledTimes(1)
    cancelar()
    a.marcarFallo()
    expect(avisar).toHaveBeenCalledTimes(1)
    expect(a.leer().fallo).toBe(true)
  })
})
