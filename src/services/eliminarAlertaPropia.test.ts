import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { conRespaldo } from './repositorio'
import { crearRepositorioMock } from './repositorioMock'
import { crearRepositorioSupabase } from './repositorioSupabase'

const alerta = { product_name: 'Café Demo', category: 'despensa' as const, alert_type: 'oferta_falsa' as const, description: 'El cartel dice oferta pero sube el precio' }

/** PostgREST simulado: anota los filtros del borrado. */
function db(yo: { data: unknown; error: unknown }, borrado: { data: { id: string }[] | null; error: unknown }) {
  const filtros: Record<string, string> = {}
  const consulta = { eq(campo: string, valor: string) { filtros[campo] = valor; return consulta }, select: async () => borrado }
  const from = vi.fn(() => ({ delete: () => consulta }))
  const rpc = vi.fn(async () => yo)
  return { db: { from, rpc } as unknown as SupabaseClient, filtros, from }
}
const sesion = { data: 'demo_a', error: null }

describe('eliminarAlertaPropia', () => {
  it('mock: retira un pendiente, no un verificado ni un ejemplo', async () => {
    const repo = crearRepositorioMock({ persistir: false, demo: true })
    const ejemplos = await repo.listarAlertas()
    const { id } = await repo.reportarAlerta(alerta)
    await repo.eliminarAlertaPropia(id)
    expect(await repo.listarAlertas()).toHaveLength(ejemplos.length)
    await expect(repo.eliminarAlertaPropia(id)).rejects.toThrow('no encontrado')
    await expect(repo.eliminarAlertaPropia(ejemplos[0]?.id ?? '')).rejects.toThrow('no encontrado')
    const otra = await repo.reportarAlerta(alerta)
    await repo.verificarAlerta(otra.id)
    await expect(repo.eliminarAlertaPropia(otra.id)).rejects.toThrow('no encontrado')
  })
  it('supabase: exige id, autor y estado pendiente', async () => {
    const s = db(sesion, { data: [{ id: 'r1' }], error: null })
    await expect(crearRepositorioSupabase(s.db).eliminarAlertaPropia('r1')).resolves.toBeUndefined()
    expect(s.from).toHaveBeenCalledWith('price_alerts')
    expect(s.filtros).toEqual({ id: 'r1', reporter_id: 'demo_a', status: 'pendiente' })
  })
  it('supabase: sin sesión no intenta borrar', async () => {
    const s = db({ data: null, error: null }, { data: [], error: null })
    await expect(crearRepositorioSupabase(s.db).eliminarAlertaPropia('r1')).rejects.toThrow('Inicia sesión')
    expect(s.from).not.toHaveBeenCalled()
  })
  it('supabase: avisa si no borró nada y propaga los errores', async () => {
    await expect(crearRepositorioSupabase(db(sesion, { data: [], error: null }).db).eliminarAlertaPropia('ajena')).rejects.toThrow('no encontrado')
    const permiso = { message: 'permission denied', code: '42501' }
    await expect(crearRepositorioSupabase(db(sesion, { data: null, error: permiso }).db).eliminarAlertaPropia('r1')).rejects.toBe(permiso)
    await expect(crearRepositorioSupabase(db({ data: null, error: permiso }, { data: [], error: null }).db).eliminarAlertaPropia('r1')).rejects.toBe(permiso)
  })
  it('sin red no borra en el respaldo: muestra el fallo', async () => {
    const respaldo = crearRepositorioMock({ persistir: false })
    const { id } = await respaldo.reportarAlerta(alerta)
    const red = new TypeError('Failed to fetch')
    const repo = conRespaldo({ ...respaldo, nombre: 'supabase', eliminarAlertaPropia: async () => Promise.reject(red) }, respaldo)
    await expect(repo.eliminarAlertaPropia(id)).rejects.toBe(red)
    expect(await respaldo.listarAlertas()).toHaveLength(1)
  })
})
