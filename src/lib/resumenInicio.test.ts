import { describe, expect, it } from 'vitest'
import type { PriceAlert, Scan } from '../types/repositorio'
import { pulsoPercha, resumenAhorro } from './resumenInicio'

// Datos 100 % ficticios.
function scan(precioA: number, precioB: number): Scan {
  return {
    id: crypto.randomUUID(), created_at: '2026-12-01T10:00:00Z', unit: 'g', winner: 'A', savings_percent: 0, source: 'ia',
    product_a: { product_name: 'Arroz Demo 1 kg', price: precioA, quantity: 1000, unit: 'g' },
    product_b: { product_name: 'Arroz Demo 2 kg', price: precioB, quantity: 2000, unit: 'g' },
  }
}

function alerta(id: string, status: PriceAlert['status'], fecha: string, verificada: string | null = null): PriceAlert {
  return {
    id, status, created_at: fecha, verified_at: verificada, product_name: `Producto ${id}`, category: 'otro',
    alert_type: 'oferta_falsa', description: 'Descripción ficticia de prueba.',
  }
}

describe('resumenAhorro', () => {
  it('suma el dinero ahorrado y promedia el porcentaje de los duelos con ganador', () => {
    // A: 1,00 $/kg vs B: 1,20 $/kg → gana A, ahorra 0,0002 $/g × 1000 g = 0,20 $ (16,7 %).
    // B gana: A 1,50 $/kg vs B 1,20 $/kg → ahorra 0,0003 $/g × 2000 g = 0,60 $ (20 %).
    const r = resumenAhorro([scan(1, 2.4), scan(1.5, 2.4), scan(1, 2)])
    expect(r.duelos).toBe(3)
    expect(r.ahorroAcumulado).toBeCloseTo(0.8)
    expect(r.ahorroPromedio).toBeCloseTo((100 / 6 + 20) / 2)
  })

  it('sin duelos devuelve ceros', () => {
    expect(resumenAhorro([])).toEqual({ duelos: 0, ahorroAcumulado: 0, ahorroPromedio: 0 })
  })
})

describe('pulsoPercha', () => {
  it('devuelve hasta 3 verificadas, la fecha de observación más reciente primero (verificar no rejuvenece)', () => {
    const lista = [
      alerta('a', 'verificado', '2026-12-01T00:00:00Z'),
      alerta('b', 'pendiente', '2026-12-09T00:00:00Z'),
      alerta('c', 'verificado', '2026-11-20T00:00:00Z', '2026-12-08T00:00:00Z'),
      alerta('d', 'verificado', '2026-12-05T00:00:00Z'),
      alerta('e', 'verificado', '2026-11-01T00:00:00Z'),
    ]
    expect(pulsoPercha(lista).map((a) => a.id)).toEqual(['d', 'a', 'c'])
    expect(pulsoPercha(lista, 1)).toHaveLength(1)
  })
})
