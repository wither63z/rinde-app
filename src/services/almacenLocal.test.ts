import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { claveRespaldo } from './almacenLocal'
import { CLAVE_COLA, encolar, leerCola } from './colaSincronizacion'
import { agregarALista, CLAVE_LISTA, leerLista } from './listaLocal'
import { CLAVE_LOCAL, contarEscaneosLocales, crearRepositorioMock } from './repositorioMock'

const guardado = new Map<string, string>()
const poner = (clave: string, dato: unknown) => guardado.set(clave, typeof dato === 'string' ? dato : JSON.stringify(dato))
const respaldo = (clave: string) => guardado.get(claveRespaldo(clave))

beforeEach(() => {
  guardado.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
    removeItem: (k: string) => void guardado.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

const item = (id: string, extra = {}) => ({ id, nombre: `Producto ${id}`, precio: 1, ahorro: 0, ...extra })

describe('lista guardada por otra versión', () => {
  it('conserva los productos y solo quita la etiqueta que ya no existe', () => {
    poner(CLAVE_LISTA, { version: 1, presupuesto: 10, items: [item('1'), item('2', { local: 'local_retirado', pagado: 2 })] })
    const lista = leerLista()
    expect(lista.presupuesto).toBe(10)
    expect(lista.items).toHaveLength(2)
    expect(lista.items[1]).toMatchObject({ id: '2', pagado: 2 })
    expect(lista.items[1]?.local).toBeUndefined()
  })

  it('al agregar otro producto no se pierde lo anterior y queda copia de lo apartado', () => {
    const original = JSON.stringify({ version: 1, presupuesto: 10, items: [item('1'), item('2'), { id: '3' }] })
    poner(CLAVE_LISTA, original)
    expect(agregarALista({ nombre: 'Nuevo', precio: 1, ahorro: 0 }).ok).toBe(true)
    expect(leerLista().items).toHaveLength(3)
    expect(respaldo(CLAVE_LISTA)).toBe(original)
  })

  it.each(['{roto', 'null', '[]', '7'])('abre vacía y deja copia si el dato es %s', (crudo) => {
    poner(CLAVE_LISTA, crudo)
    expect(leerLista().items).toEqual([])
    expect(respaldo(CLAVE_LISTA)).toBe(crudo)
  })

  it('no crea copias cuando todo está bien', () => {
    agregarALista({ nombre: 'Nuevo', precio: 1, ahorro: 0 })
    leerLista()
    expect(respaldo(CLAVE_LISTA)).toBeUndefined()
  })
})

it('la cola aparta el envío que no se entiende y conserva los demás', () => {
  const alerta = { product_name: 'Demo', category: 'otro', alert_type: 'oferta_real', description: 'Reporte ficticio de prueba' }
  encolar('alerta', alerta)
  encolar('alerta', alerta)
  const cola = JSON.parse(guardado.get(CLAVE_COLA) ?? '[]') as { datos: { category: string } }[]
  if (cola[0]) cola[0].datos.category = 'categoria_retirada'
  poner(CLAVE_COLA, cola)
  expect(leerCola()).toHaveLength(1)
  encolar('alerta', alerta)
  expect(leerCola()).toHaveLength(2)
  expect(respaldo(CLAVE_COLA)).toContain('categoria_retirada')
})

describe('historial del dispositivo', () => {
  const p = { product_name: 'Demo', price: 1, quantity: 1, unit: 'g' }
  const duelo = { id: 'a', created_at: '2026-01-01T00:00:00.000Z', product_a: p, product_b: p, unit: 'g', winner: 'A', savings_percent: 1, source: 'manual' }

  it.each(['{roto', 'null', '[]', '{"scans":7}'])('no lanza si el dato es %s', async (crudo) => {
    poner(CLAVE_LOCAL, crudo)
    expect(await crearRepositorioMock().listarEscaneos()).toEqual([])
  })

  it('aparta el registro dañado, conserva los demás y sus campos de más', async () => {
    poner(CLAVE_LOCAL, { scans: [{ id: 'roto' }, { ...duelo, nota: 'x' }, { ...duelo, id: 'b', category: 'retirada' }], alerts: [] })
    const scans = await crearRepositorioMock().listarEscaneos()
    expect(scans).toMatchObject([{ id: 'a', nota: 'x' }, { id: 'b', category: 'otro' }])
    expect(contarEscaneosLocales()).toBe(2)
    expect(respaldo(CLAVE_LOCAL)).toContain('roto')
  })
})
