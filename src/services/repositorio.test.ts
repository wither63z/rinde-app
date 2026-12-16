import { describe, expect, it } from 'vitest'
import { conRespaldo } from './repositorio'
import { crearRepositorioMock } from './repositorioMock'
import type { RepositorioRinde } from '../types/repositorio'

const alerta = {
  product_name: 'Café Demo',
  category: 'despensa' as const,
  alert_type: 'oferta_falsa' as const,
  description: 'El cartel dice oferta pero sube el precio por gramo',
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
