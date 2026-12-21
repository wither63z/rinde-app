import { describe, expect, it } from 'vitest'
import { elegirNoticias } from './boletinRss.ts'
import { porTurno, TURNO_S } from './turnosBoletin.ts'
import { BOLETIN_LOCAL } from '../../src/data/boletinLocal.ts'
import { boletinSchema } from '../../src/schemas/boletin.schemas.ts'

const hora = new Date('2026-12-14T10:00:00Z')
const turno = (n: number) => new Date(hora.getTime() + n * TURNO_S * 1000)
const items = Array.from({ length: 12 }, (_, n) => ({
  titulo: ['Precio del arroz', 'Canasta básica', 'Tarifas eléctricas', 'Gasolina extra', 'Inflación anual', 'Supermercados abren', 'Subsidio al diésel', 'Alimentos importados', 'Aranceles nuevos', 'Consumidores reclaman', 'Descuentos navideños', 'Costo de vida'][n]! + ' en Ecuador', medio: 'medio' + n % 4 + '.ec', enlace: 'https://medio.ec/' + n,
  fecha: new Date(hora.getTime() - n * 1000), entradilla: 'Entradilla ficticia para la prueba.',
}))

describe('turnos del boletín', () => {
  it('mantiene la novedad y permite ver todas las demás sin repetir enlaces', () => {
    const enlaces = new Set<string>()
    for (let i = 0; i < items.length; i++) {
      const b = elegirNoticias(items, turno(i))!
      expect(b.notas[0]?.fuente?.url).toBe(items[0]?.enlace)
      expect(new Set(b.notas.map(n => n.fuente?.url)).size).toBe(8)
      b.notas.forEach(n => enlaces.add(n.fuente!.url))
    }
    expect(enlaces.size).toBe(12)
  })
  it('incluye compras y excluye sucesos sin relación con el consumo', () => {
    const lista = ['Horarios de mercados en Quito', 'Prisión por venta de droga en supermercados', 'Gastos personales de los hogares']
    const notas = lista.map((titulo, i) => ({ ...items[i]!, titulo }))
    expect(elegirNoticias(notas, hora)?.notas.map(n => n.titulo)).toEqual([lista[0], lista[2]])
  })
  it('es estable dentro del turno y cambia al siguiente', () => {
    const lista = (i: number) => porTurno(items, turno(i), 8, 3)
    expect(lista(0)).toEqual(lista(0.98))
    expect(lista(0)).not.toEqual(lista(1))
  })
  it('filtra enlaces repetidos con parámetros y conserva el respaldo dentro del contrato', () => {
    const nota = items[0]!
    expect(elegirNoticias([nota, { ...nota, titulo: 'Tarifas nuevas', enlace: nota.enlace + '?utm=1' }], hora)?.notas).toHaveLength(1)
    expect(boletinSchema.safeParse(BOLETIN_LOCAL).success).toBe(true)
  })
})
