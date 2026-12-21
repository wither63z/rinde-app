import { describe, expect, it } from 'vitest'
import type { Scan } from '../types/repositorio'
import { historialCsv, historialJson } from './exportarHistorial'

const scan: Scan = {
  id: 'demo-1', created_at: '2026-01-15T12:00:00Z', unit: 'g', winner: 'B', savings_percent: 12.345, source: 'manual',
  product_a: { product_name: 'Arroz Demo, 1 kg', price: 1.5, quantity: 1000, unit: 'g' },
  product_b: { product_name: 'Arroz "Ahorro" Demo', price: 2.6, quantity: 2000, unit: 'g' },
}

describe('exportarHistorial', () => {
  it('genera CSV con encabezado y escapa comas y comillas', () => {
    const [cab, fila] = historialCsv([scan]).split('\n')
    expect(cab).toBe('fecha,producto_a,precio_a,cantidad_a,producto_b,precio_b,cantidad_b,unidad,ganador,ahorro_pct,categoria,origen')
    expect(fila).toBe('2026-01-15T12:00:00Z,"Arroz Demo, 1 kg",1.5,1000,"Arroz ""Ahorro"" Demo",2.6,2000,g,B,12.3,Otro,Manual')
  })
  it('categoría legible y origen de los datos', () => {
    const fin = (s: Partial<Scan>) => historialCsv([{ ...scan, ...s }]).split('\n')[1]?.split(',').slice(-2)
    expect(fin({ category: 'cuidado_personal', source: 'ia' })).toEqual(['Cuidado personal', 'IA'])
    expect(fin({ category: 'ferreteria', source: 'offline' })).toEqual(['Ferretería', 'Manual'])
  })
  it('CSV vacío solo trae el encabezado', () => {
    expect(historialCsv([]).split('\n')).toHaveLength(1)
  })
  it('JSON incluye versión, fecha y comparaciones', () => {
    const j = JSON.parse(historialJson([scan], new Date('2026-02-01T00:00:00Z'))) as { version: number; exportado: string; comparaciones: unknown[] }
    expect(j).toMatchObject({ version: 1, exportado: '2026-02-01T00:00:00.000Z' })
    expect(j.comparaciones).toHaveLength(1)
  })
})
