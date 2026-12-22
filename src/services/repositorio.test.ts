import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { conRespaldo } from './repositorio'
import { crearRepositorioMock } from './repositorioMock'
import { crearRepositorioSupabase } from './repositorioSupabase'
import type { NewScan, RepositorioRinde } from '../types/repositorio'

const alerta = {
  product_name: 'Café Demo',
  category: 'despensa' as const,
  alert_type: 'oferta_falsa' as const,
  description: 'El cartel dice oferta pero sube el precio por gramo',
}

const producto = { product_name: 'Detergente Demo', price: 4.5, quantity: 20, unit: 'usos' as const }
const duelo: NewScan = { product_a: producto, product_b: { ...producto, price: 5 }, unit: 'usos', winner: 'A', savings_percent: 10, source: 'manual' }

/** PostgREST simulado: anota la consulta de borrado y responde lo indicado. */
function dbQueBorra(respuesta: { data: { id: string }[] | null; error: unknown }) {
  const select = vi.fn(async () => respuesta)
  const eq = vi.fn(() => ({ select }))
  const from = vi.fn(() => ({ delete: () => ({ eq }) }))
  return { db: { from } as unknown as SupabaseClient, from, eq }
}

function repoQueFalla(error: unknown): RepositorioRinde {
  const base = crearRepositorioMock({ persistir: false })
  return { ...base, nombre: 'supabase', listarAlertas: async () => Promise.reject(error) }
}

describe('repositorio mock', () => {
  it('reporta como pendiente, filtra sin tildes y verifica', async () => {
    const repo = crearRepositorioMock({ persistir: false })
    const creada = await repo.reportarAlerta(alerta)
    expect(creada.status).toBe('pendiente')
    expect(await repo.listarAlertas({ query: 'cafe' })).toHaveLength(1)
    expect(await repo.listarAlertas({ status: 'verificado' })).toHaveLength(0)
    const verificada = await repo.verificarAlerta(creada.id)
    expect(verificada.status).toBe('verificado')
    expect(verificada.verified_at).not.toBeNull()
  })

  it('no verifica un reporte vencido (más de 15 días): no recibe un sello nuevo', async () => {
    const repo = crearRepositorioMock({ persistir: false })
    const creada = await repo.reportarAlerta(alerta)
    creada.created_at = new Date(Date.now() - 20 * 86_400_000).toISOString()
    await expect(repo.verificarAlerta(creada.id)).rejects.toThrow('vencido')
    expect(await repo.listarAlertas({ status: 'verificado' })).toHaveLength(0)
  })
})

describe('conRespaldo', () => {
  it('usa el mock cuando falla la red', async () => {
    const respaldo = crearRepositorioMock({ persistir: false })
    await respaldo.reportarAlerta(alerta)
    const repo = conRespaldo(repoQueFalla(new TypeError('Failed to fetch')), respaldo)
    expect(await repo.listarAlertas()).toHaveLength(1)
  })

  it('no oculta rechazos de RLS', async () => {
    const rls = { message: 'new row violates row-level security policy', code: '42501' }
    const repo = conRespaldo(repoQueFalla(rls), crearRepositorioMock({ persistir: false }))
    await expect(repo.listarAlertas()).rejects.toBe(rls)
  })
})

describe('eliminarEscaneo', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mock: borra solo la comparación indicada y lo conserva al recargar', async () => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
    const repo = crearRepositorioMock()
    const primera = await repo.guardarEscaneo(duelo)
    const segunda = await repo.guardarEscaneo(duelo)
    await repo.eliminarEscaneo(primera.id)
    expect((await crearRepositorioMock().listarEscaneos()).map((s) => s.id)).toEqual([segunda.id])
    await expect(repo.eliminarEscaneo(primera.id)).rejects.toThrow('no encontrada')
  })

  it('supabase: borra por id en scans', async () => {
    const { db, from, eq } = dbQueBorra({ data: [{ id: 'demo-1' }], error: null })
    await expect(crearRepositorioSupabase(db).eliminarEscaneo('demo-1')).resolves.toBeUndefined()
    expect(from).toHaveBeenCalledWith('scans')
    expect(eq).toHaveBeenCalledWith('id', 'demo-1')
  })

  it('supabase: avisa si RLS no borró nada y propaga los errores', async () => {
    await expect(crearRepositorioSupabase(dbQueBorra({ data: [], error: null }).db).eliminarEscaneo('ajena')).rejects.toThrow('no encontrada')
    const permiso = { message: 'permission denied for table scans', code: '42501' }
    await expect(crearRepositorioSupabase(dbQueBorra({ data: null, error: permiso }).db).eliminarEscaneo('demo-1')).rejects.toBe(permiso)
  })

  it('sin red no borra en el respaldo: muestra el fallo', async () => {
    const respaldo = crearRepositorioMock({ persistir: false })
    const local = await respaldo.guardarEscaneo(duelo)
    const red = new TypeError('Failed to fetch')
    const repo = conRespaldo({ ...respaldo, nombre: 'supabase', eliminarEscaneo: async () => Promise.reject(red) }, respaldo)
    await expect(repo.eliminarEscaneo(local.id)).rejects.toBe(red)
    expect(await respaldo.listarEscaneos()).toHaveLength(1)
  })
})
