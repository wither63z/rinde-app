import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NewScan } from '../types/repositorio'
import { guardarCodigo } from './codigosLocales'
import { registrarDueno } from './duenoSesion'
import { sincronizarCola, encolar } from './colaSincronizacion'
import { CLAVE_HISTORIAL_PRECIOS, evaluarPrecioHoy, historialDe, leerHistorialPrecios, registrarPrecios } from './historialPreciosLocal'
import { conCodigos, repositorioParaSubir } from './repositorio'
import { crearRepositorioMock } from './repositorioMock'

const memoria = new Map<string, string>()
const producto = { product_name: 'Arroz Demo', price: 2, quantity: 1000, unit: 'g' as const }
const duelo: NewScan = { product_a: producto, product_b: { ...producto, product_name: 'Arroz Demo B', price: 3 }, unit: 'g', winner: 'A', savings_percent: 33, source: 'manual' }

beforeEach(() => {
  memoria.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null, setItem: (k: string, v: string) => void memoria.set(k, v), removeItem: (k: string) => void memoria.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('memoria de precios del dispositivo', () => {
  it('evalúa el precio de hoy frente a los guardados', () => {
    registrarPrecios([{ nombre: 'Arroz Demo', unidad: 'g', precio: 2, cantidad: 1000 }], new Date('2026-01-01T12:00:00Z'))
    registrarPrecios([{ nombre: 'Arroz Demo', unidad: 'g', precio: 3, cantidad: 1000 }], new Date('2026-01-08T12:00:00Z'))
    expect(evaluarPrecioHoy({ nombre: 'ARROZ demo', unidad: 'g', precio: 0.9, cantidad: 500 })).toMatchObject({ clasificacion: 'minimo_historico', puntos: 2 })
    expect(evaluarPrecioHoy({ nombre: 'Arroz Demo', unidad: 'g', precio: 2, cantidad: 0 })).toBeNull()
    expect(evaluarPrecioHoy({ nombre: 'Fideo Demo', unidad: 'g', precio: 2, cantidad: 400 })).toBeNull()
  })

  it('descarta solo las filas manipuladas', () => {
    registrarPrecios([{ nombre: 'Arroz Demo', unidad: 'g', precio: 2, cantidad: 1000 }])
    const buenas = JSON.parse(memoria.get(CLAVE_HISTORIAL_PRECIOS) ?? '[]') as unknown[]
    memoria.set(CLAVE_HISTORIAL_PRECIOS, JSON.stringify([{ nombre: '<b>' }, null, ...buenas]))
    expect(leerHistorialPrecios()).toHaveLength(1)
    for (const roto of ['{', '{}', 'null']) {
      memoria.set(CLAVE_HISTORIAL_PRECIOS, roto)
      expect(leerHistorialPrecios()).toEqual([])
    }
  })

  it('sin almacenamiento o lleno no interrumpe', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError') } })
    expect(() => registrarPrecios([{ nombre: 'Arroz Demo', unidad: 'g', precio: 2, cantidad: 1000 }])).not.toThrow()
    vi.stubGlobal('localStorage', undefined)
    expect(leerHistorialPrecios()).toEqual([])
  })
})

describe('se actualiza sola', () => {
  it('al guardar un duelo y al guardar un código', async () => {
    await conCodigos(crearRepositorioMock({ persistir: false })).guardarEscaneo(duelo)
    expect(leerHistorialPrecios().map((h) => h.nombre).sort()).toEqual(['Arroz Demo', 'Arroz Demo B'])
    guardarCodigo({ codigo: '12345670', nombre: 'Arroz Demo', ultimoPrecio: 2.5, cantidad: 1000, unidad: 'g' })
    expect(historialDe('Arroz Demo', 'g')?.puntos.map((p) => p.precio)).toEqual([2, 2.5])
  })

  it('si el duelo no se guarda, el precio no se anota', async () => {
    const repo = conCodigos({ ...crearRepositorioMock({ persistir: false }), guardarEscaneo: async () => Promise.reject(new Error('RLS')) })
    await expect(repo.guardarEscaneo(duelo)).rejects.toThrow('RLS')
    expect(leerHistorialPrecios()).toEqual([])
  })

  it('subir la cola no vuelve a anotar precios viejos con fecha de hoy', async () => {
    registrarDueno('ana_demo')
    encolar('escaneo', duelo)
    expect(await sincronizarCola(repositorioParaSubir())).toBe(1)
    expect(leerHistorialPrecios()).toEqual([])
    registrarDueno(null)
  })
})
