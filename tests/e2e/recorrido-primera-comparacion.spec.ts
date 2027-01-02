import { expect, test, type Page } from '@playwright/test'
import { CELULAR, pendiente, preparar, sesion } from '../apoyo/appConServidor'

/**
 * Punto 29 del plan v2: caminos desde la primera apertura hasta la primera comparación útil
 * (veredicto visible y guardado). Productos, cuentas y servidores ficticios.
 */
const CASILLA = 'He leído y estoy de acuerdo con los Términos y Condiciones de Rinde'
const scansLocales = (page: Page) =>
  page.evaluate(() => (JSON.parse(localStorage.getItem('rinde:mock:v1') ?? '{"scans":[]}') as { scans: unknown[] }).scans.length)

/** Cuenta cada acción de la persona para informar el camino más corto, sin inventar tiempos. */
function contador() {
  let n = 0
  return { mas: <T,>(p: Promise<T>) => { n++; return p }, total: () => n }
}

async function aceptarYEmpezar(page: Page, accion: <T>(p: Promise<T>) => Promise<T>) {
  await accion(page.getByRole('checkbox', { name: CASILLA, exact: true }).check())
  await accion(page.getByRole('button', { name: 'Continuar' }).click())
  await accion(page.getByRole('dialog').getByRole('button', { name: 'Empezar' }).click())
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

/** El camino más corto en Manual: precio y un atajo de cantidad por producto. A: $2,40 / 500 g · B: $1,50 / 250 g. */
async function compararMinimo(page: Page, accion: <T>(p: Promise<T>) => Promise<T>) {
  await accion(page.getByRole('button', { name: 'Escribir los precios a mano' }).click())
  for (const [lado, precio, atajo] of [['A', '2,40', '500 g'], ['B', '1,50', '250 g']] as const) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await accion(grupo.getByLabel('Precio del cartel').fill(precio))
    await accion(grupo.getByRole('button', { name: `${atajo} para el producto ${lado}`, exact: true }).click())
  }
  const resultado = page.getByRole('region', { name: 'Resultado', exact: true })
  await expect(resultado).toContainText('Conviene A')
  return resultado
}

test.describe('Invitado desde la primera apertura', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('términos, guía, veredicto y guardado en el teléfono sin salir a otros servidores', async ({ page }) => {
    const externas: string[] = []
    page.on('request', r => { if (!new URL(r.url()).hostname.startsWith('127.0.0.1')) externas.push(r.url()) })
    const c = contador()
    await page.goto('/app/')
    await aceptarYEmpezar(page, c.mas)
    await compararMinimo(page, c.mas)
    const hastaVeredicto = c.total()
    await c.mas(page.getByRole('button', { name: 'Guardar comparación' }).click())
    await expect(page.getByText('Comparación guardada.')).toBeVisible()
    await expect.poll(() => scansLocales(page)).toBe(1)
    console.log(`RINDE-MEDIDA recorrido-invitado acciones_hasta_veredicto=${hastaVeredicto} acciones_hasta_guardado=${c.total()}`)

    // Al recargar se conserva la sección abierta (#manual).
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await scansLocales(page)).toBe(1)
    expect(externas).toEqual([])
  })

  test('la red se corta y vuelve durante la primera comparación sin perder datos', async ({ page, context }) => {
    const c = contador()
    await page.goto('/app/')
    await aceptarYEmpezar(page, c.mas)
    // Las pestañas se descargan al entrar; después la persona pierde la señal.
    await page.waitForLoadState('networkidle')
    await context.setOffline(true)
    await c.mas(page.getByRole('button', { name: 'Escribir los precios a mano' }).click())
    await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
    const a = page.getByRole('group', { name: 'Producto A', exact: true })
    await a.getByLabel('Precio del cartel').fill('2,40')
    await a.getByRole('button', { name: '500 g para el producto A', exact: true }).click()
    await context.setOffline(false)
    const b = page.getByRole('group', { name: 'Producto B', exact: true })
    await b.getByLabel('Precio del cartel').fill('1,50')
    await context.setOffline(true)
    await b.getByRole('button', { name: '250 g para el producto B', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Resultado', exact: true })).toContainText('Conviene A')
    await page.getByRole('button', { name: 'Guardar comparación' }).click()
    await expect(page.getByText('Comparación guardada.')).toBeVisible()
    await context.setOffline(false)
    // Al recargar se conserva la sección abierta (#manual).
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
    expect(await scansLocales(page)).toBe(1)
  })
})

test('cuenta de prueba: el servidor cae al guardar y la comparación sube una sola vez', async ({ page }) => {
  await page.clock.install()
  const { base, estado } = await preparar(page, 'bien')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  // El servidor ficticio responde 503 (sin cortar el navegador: Vite recargaría la página al reconectar).
  estado.red = 'caído'
  await compararMinimo(page, p => p)
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(pendiente(page)).toBeVisible()
  // Caída más larga que el reintento automático de 20 s: se anota qué pasa, sin darlo por bueno o malo.
  await page.clock.runFor(25_000)
  estado.red = 'bien'
  await page.clock.runFor(120_000)
  const sigue = await pendiente(page).count()
  console.log(`RINDE-MEDIDA cola caida_45s pendiente_2min_despues_de_volver=${sigue > 0}`)
  // Al volver a la app (cambiar de app y regresar) se sube.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect.poll(() => base.filas('scans').map(f => f.user_id)).toEqual(['ana_demo'])
  await expect(pendiente(page)).toHaveCount(0)
  await page.clock.runFor(30_000)
  expect(base.filas('scans')).toHaveLength(1)
})
