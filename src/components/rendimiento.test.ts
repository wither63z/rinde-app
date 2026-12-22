import { clavesFechas, diasCompletos, hoyLocal, leerFechas } from './fechasRendimiento'
import { expect, test, vi } from 'vitest'
import { ajustesDesde, evaluarConAjustes } from '../lib/ajustesProducto'
import { estimar, requiereRendimiento, type Rendimiento } from './rendimiento'

const a = { price: 6, quantity: 150, product_name: 'Spray' }
const b = { price: 3, quantity: 50, product_name: 'Barra' }
const par = { A: ajustesDesde('g'), B: ajustesDesde('g') }
const usos: Rendimiento = { base: 'usos', A: '60', B: '20' }

test('normaliza pesos y volúmenes sin cruzar dimensiones', () => {
  for (const [mayor, menor] of [['kg', 'g'], ['l', 'ml']] as const) {
    const ajustes = { A: { ...par.A, unidad: mayor }, B: ajustesDesde(menor) }
    expect(requiereRendimiento({}, {}, ajustes)).toBe(false)
    expect(evaluarConAjustes({ A: { price: 5, quantity: 1 }, B: { price: 3, quantity: 500 } }, ajustes))
      .toMatchObject({ ok: true, ganador: 'A', unit: menor })
  }
  expect(requiereRendimiento({}, {}, { ...par, B: ajustesDesde('ml') })).toBe(true)
  expect(requiereRendimiento(a, b, par)).toBe(true)
  expect(requiereRendimiento(b, a, par)).toBe(true)
})

test('usos y días por paquete con precio efectivo, empate e inválidos', () => {
  expect(estimar(a, b, par, usos)).toEqual({ A: 0.1, B: 0.15, ganador: 'A' })
  expect(estimar(a, b, par, { ...usos, base: 'dias', B: '30' })?.ganador).toBe('empate')
  expect(estimar(a, b, { ...par, B: { ...par.B, promo: { tipo: '2x1' } } }, usos)?.ganador).toBe('B')
  for (const B of ['', '0', '-2', '2,', '1.2,3', 'NaN']) expect(estimar(a, b, par, { ...usos, B })).toBeNull()
  expect(estimar({}, b, par, usos)).toBeNull()
})

test('un objeto no equivale a un uso y el peso de un aerosol no se deriva de ml', () => {
  expect(requiereRendimiento({}, {}, { A: ajustesDesde('unidades'), B: ajustesDesde('usos') })).toBe(true)
  const ajustes = { A: ajustesDesde('ml'), B: ajustesDesde('g') }
  const spray = { ...a, quantity: 150 }
  const barra = { ...b, quantity: 50 }
  const peso: Rendimiento = { base: 'peso', A: '', B: '' }
  expect(estimar(spray, barra, ajustes, peso)).toBeNull()
  expect(estimar(spray, barra, ajustes, { ...peso, A: '120' })).toEqual({ A: 0.05, B: 0.06, ganador: 'A' })
  expect(estimar(spray, barra, ajustes, { ...peso, A: '0' })).toBeNull()
  expect(estimar(spray, barra, ajustes, { ...peso, A: '100' })?.ganador).toBe('empate')
})

test('no redondea el costo antes de determinar el ganador o el empate', () => {
  const r = { ...usos, A: '100', B: '100' }
  expect(estimar({ ...a, price: 2.01 }, { ...b, price: 2.02 }, par, r)?.ganador).toBe('A')
  expect(estimar({ ...a, price: 0.3 }, { ...b, price: 0.1 }, par, { ...r, A: '3', B: '1' })?.ganador).toBe('empate')
})

test('fechas de calendario válidas, incluido cambio de horario, bisiesto y cambio de año', () => {
  const dias = (apertura: string, fin: string) => diasCompletos({ apertura, fin })
  expect(dias('2024-03-09', '2024-03-11')).toBe(2)
  expect(dias('2024-11-02', '2024-11-04')).toBe(2)
  expect(dias('2024-02-28', '2024-03-01')).toBe(2)
  expect(dias('2024-12-31', '2025-01-01')).toBe(1)
  for (const fin of ['', '2025-02-29', '2025-01-01', '2024-12-20']) expect(dias('2025-01-01', fin)).toBeNull()
  expect(estimar(a, b, par, { base: 'dias', A: '1,5', B: '20' })).toBeNull()
})

test('el borrador local distingue cuenta, producto y presentación', () => {
  const clave = clavesFechas('usuario1', a, b, par).A
  expect(clave).toBeTruthy()
  expect(clavesFechas('usuario1', b, a, par).B).toBe(clave)
  expect(clavesFechas('usuario2', a, b, par).A).not.toBe(clave)
  expect(clavesFechas('usuario1', a, { ...b, quantity: 10 }, par).A).not.toBe(clave)
  expect(clavesFechas(null, a, b, par).A).toBeNull()
  expect(clavesFechas('usuario1', a, a, par).A).toBeNull()
  expect(clavesFechas('usuario1', {}, b, par).A).toBeNull()
})

test('la duración observada no completa fechas futuras', () => {
  const hoy = hoyLocal(new Date(2026, 11, 21, 23, 50))
  expect(hoy).toBe('2026-12-21')
  expect(diasCompletos({ apertura: '2026-12-18', fin: hoy }, hoy)).toBe(3)
  expect(diasCompletos({ apertura: '2026-12-18', fin: '2026-12-22' }, hoy)).toBeNull()
  expect(diasCompletos({ apertura: '2026-12-22', fin: '2026-12-23' }, hoy)).toBeNull()
})

test('corregir precio conserva fechas y solo se recuperan borradores viejos unívocos', () => {
  const nuevo = clavesFechas('usuario1', a, b, par).A!
  expect(clavesFechas('usuario1', { ...a, price: 6.01 }, b, par).A).toBe(nuevo)
  const datos = new Map<string, string>()
  const anterior = (cuenta: string, precio: number) => {
    const A = JSON.stringify(['Spray', precio, 150, 'g'])
    const B = JSON.stringify(['Barra', 3, 50, 'g'])
    const par = [A, B].sort()
    return 'rinde:fechas:v1:' + JSON.stringify([cuenta, par]) + ':' + par.indexOf(A)
  }
  vi.stubGlobal('localStorage', {
    get length() { return datos.size },
    key: (i: number) => [...datos.keys()][i] ?? null,
    getItem: (k: string) => datos.get(k) ?? null,
  })
  const fecha = { apertura: '2026-02-28', fin: '' }
  const otra = { apertura: '2026-02-15', fin: '' }
  const sin = { apertura: '', fin: '' }
  try {
    datos.set(anterior('usuario2', 6), JSON.stringify(otra))
    datos.set(anterior('usuario1', 6), JSON.stringify(fecha))
    expect(leerFechas(nuevo)).toEqual(fecha)
    datos.set(anterior('usuario1', 7), JSON.stringify(otra))
    expect(leerFechas(nuevo)).toEqual(sin)
    datos.delete(anterior('usuario1', 7))
    datos.set(nuevo, JSON.stringify(sin))
    expect(leerFechas(nuevo)).toEqual(sin)
  } finally { vi.unstubAllGlobals() }
})
