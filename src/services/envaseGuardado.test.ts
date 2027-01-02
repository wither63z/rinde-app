import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { crearRedFicticia } from '../../tests/apoyo/redFicticia'
import type { NewScan } from '../types/repositorio'
import { sincronizarCola } from './colaSincronizacion'
import { obtenerRepositorio, repositorioParaSubir } from './repositorio'

vi.mock('./configPublica', () => ({
  configuracionPublica: { mock: false, supabaseUrl: 'https://base.example', supabaseAnon: 'prueba-ficticia' },
}))

/** Un 3×2 de tres bolsas de 200 g tal como lo guarda la app. Datos 100 % ficticios. */
const tresPorDos = { product_name: 'Fideo Demo 200 g', price: 2.4, quantity: 600, unit: 'g' as const, package_quantity: 200 }
const duelo: NewScan = {
  product_a: tresPorDos, product_b: { product_name: 'Fideo Otro Demo', price: 2, quantity: 400, unit: 'g', package_quantity: 400 },
  unit: 'g', winner: 'A', savings_percent: 20, source: 'ia',
}

let mundo: ReturnType<typeof crearRedFicticia>
beforeEach(() => { mundo = crearRedFicticia(); mundo.entrar('ana_demo') })
afterEach(() => { mundo.salir(); vi.unstubAllGlobals() })

/** Sin red, la librería reintenta las lecturas unos segundos: el reloj se adelanta. */
async function historial() {
  vi.useFakeTimers()
  try {
    const lista = obtenerRepositorio().listarEscaneos()
    await vi.runAllTimersAsync()
    return await lista
  } finally {
    vi.useRealTimers()
  }
}

it('con red, la base recibe el contenido de un envase junto con la compra completa', async () => {
  await obtenerRepositorio().guardarEscaneo(duelo)
  expect(mundo.base.filas('scans')[0]?.product_a).toMatchObject({ quantity: 600, price: 2.4, package_quantity: 200 })
})

it('sin red queda en el teléfono y en la cola, y llega igual a la base al volver la red', async () => {
  mundo.red = 'sin red'
  await obtenerRepositorio().guardarEscaneo(duelo)
  expect((await historial())[0]?.product_a.package_quantity).toBe(200)
  mundo.red = 'bien'
  expect(await sincronizarCola(repositorioParaSubir())).toBe(1)
  expect(mundo.base.filas('scans')[0]?.product_a).toMatchObject({ quantity: 600, package_quantity: 200 })
})
