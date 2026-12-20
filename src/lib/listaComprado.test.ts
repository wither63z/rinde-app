import { describe, expect, it } from 'vitest'
import { agregarItem, desmarcarComprado, estadoPresupuesto, fijarPresupuesto, LISTA_VACIA, limpiarComprados, marcarComprado } from './listaCompra'
import { exportarTexto, importarTexto } from './listaTexto'
import { listaCompraSchema } from '../schemas/listaCompra.schemas'

// Datos 100 % ficticios.
const base = agregarItem(
  agregarItem(fijarPresupuesto(LISTA_VACIA, 10), { nombre: 'Arroz demo 1 kg', precio: 1.2, ahorro: 0 }, 'a'),
  { nombre: 'Aceite ficticio', precio: 3.5, ahorro: 0 }, 'b',
)

describe('lista: comprado y pagado', () => {
  it('una lista antigua sin pagado sigue siendo válida y todo queda pendiente', () => {
    expect(listaCompraSchema.safeParse(base).success).toBe(true)
    expect(estadoPresupuesto(base)).toMatchObject({ gasto: 4.7, pendiente: 4.7, diferenciaCaja: 0, comprados: 0 })
  })

  it('marcar usa el precio previsto por defecto y baja lo pendiente', () => {
    const l = marcarComprado(base, 'a')
    expect(l.items[0]?.pagado).toBe(1.2)
    expect(estadoPresupuesto(l)).toMatchObject({ gasto: 4.7, pendiente: 3.5, diferenciaCaja: 0, comprados: 1 })
  })

  it('lo pagado en caja cuenta en el gasto y en la diferencia', () => {
    const l = marcarComprado(base, 'b', 3.9)
    expect(estadoPresupuesto(l)).toMatchObject({ gasto: 5.1, pendiente: 1.2, diferenciaCaja: 0.4, restante: 4.9 })
    expect(marcarComprado(base, 'b', -1)).toBe(base)
    expect(marcarComprado(base, 'b', Number.NaN)).toBe(base)
  })

  it('desmarcar quita pagado y vuelve al previsto', () => {
    const l = desmarcarComprado(marcarComprado(base, 'b', 3.9), 'b')
    expect('pagado' in (l.items[1] ?? {})).toBe(false)
    expect(estadoPresupuesto(l)).toEqual(estadoPresupuesto(base))
  })

  it('limpiar comprados deja solo lo pendiente', () => {
    expect(limpiarComprados(marcarComprado(base, 'a')).items.map((i) => i.id)).toEqual(['b'])
  })

  it('exporta [x] y [ ] y los vuelve a leer, también líneas antiguas sin casilla', () => {
    const texto = exportarTexto(marcarComprado(base, 'a', 1.1))
    expect(texto).toContain('- [x] Arroz demo 1 kg: $1,10')
    expect(texto).toContain('- [ ] Aceite ficticio: $3,50')
    expect(texto).toContain('Falta comprar: $3,50')
    const r = importarTexto(texto, (n) => `i${n}`)
    expect(r.ok && r.lista.items.map((i) => i.pagado)).toEqual([1.1, undefined])
    const viejo = importarTexto('- Pan demo: $0,50', String)
    expect(viejo.ok && viejo.lista.items[0]).toEqual({ id: '0', nombre: 'Pan demo', precio: 0.5, ahorro: 0 })
  })
})
