import { expect, test, type Page } from '@playwright/test'
import { crearBaseFicticia } from '../apoyo/baseFicticia'

/** La app real contra un Supabase de mentira que falla de varias formas. Datos ficticios. */
const APP = 'http://127.0.0.1:4176/app/'
const CELULAR = 'http://127.0.0.1:4176/tests/e2e/fixtures/app-celular.html'
type Red = 'bien' | 'se pierde la respuesta' | 'caído' | 'colgado'

async function preparar(page: Page, inicial: Red) {
  const base = crearBaseFicticia()
  const estado = { red: inicial }
  await page.addInitScript(() => {
    localStorage.setItem('rinde:onboarding:v1', '{"visto":true}')
    localStorage.setItem('rinde:terminos', '1.0')
  })
  await page.route('**/rest/v1/**', async (r) => {
    const pedido = r.request()
    const escribe = pedido.method() === 'POST' && !pedido.url().includes('/profiles')
    if (estado.red === 'colgado') return
    if (estado.red === 'caído') return r.fulfill({ status: 503, json: { message: 'caído' } })
    const { status, json } = base.responder(pedido.method(), pedido.url(), pedido.postData())
    if (estado.red === 'se pierde la respuesta' && escribe) return r.abort('connectionreset')
    return r.fulfill({ status, json })
  })
  return { base, estado }
}

async function comparar(page: Page) {
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const [lado, precio] of [['A', '2'], ['B', '3']] as const) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await grupo.getByLabel('Nombre').fill('Arroz ficticio ' + lado)
    await grupo.getByLabel('Precio del cartel').fill(precio)
    await grupo.getByLabel('Cantidad').fill('500')
  }
}
const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar comparación' }).click()

test('si se pierde la respuesta, al reconectar queda una sola comparación', async ({ page, context }) => {
  const { base, estado } = await preparar(page, 'se pierde la respuesta')
  await page.goto(APP)
  await comparar(page)
  await guardar(page)
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  expect(base.filas('scans')).toHaveLength(1)
  estado.red = 'bien'
  await context.setOffline(true)
  await context.setOffline(false)
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
  expect(await page.evaluate(() => localStorage.getItem('rinde:cola:v1'))).toBeNull()
})

test('sin aviso de reconexión, la cola se reintenta sola', async ({ page }) => {
  await page.clock.install()
  const { base, estado } = await preparar(page, 'se pierde la respuesta')
  await page.goto(APP)
  await comparar(page)
  await guardar(page)
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  estado.red = 'bien'
  await page.clock.runFor(21_000)
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
})

test('lo pendiente se sube cuando llega la sesión, aunque la red nunca cambió', async ({ page }) => {
  const { base, estado } = await preparar(page, 'caído')
  await page.goto(CELULAR)
  await comparar(page)
  await guardar(page)
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  estado.red = 'bien'
  await page.getByRole('button', { name: 'Prueba: llega la sesión' }).dispatchEvent('click')
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
})

test('sin permiso de cámara avisa, y Manual y la lista siguen', async ({ page }) => {
  await page.addInitScript(() => { Object.assign(window, { BarcodeDetector: class { async detect() { return [] } } }) })
  await preparar(page, 'bien')
  await page.goto(CELULAR)
  await page.getByRole('button', { name: /^Tomar foto de los dos productos/ }).click()
  await expect(page.getByText(/No se pudo abrir la cámara/)).toBeVisible()
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  await page.getByRole('button', { name: 'Fotografiar el código' }).click()
  await expect(page.getByText(/No se pudo abrir la cámara.*escribe los números/)).toBeVisible()
  await usarLista(page)
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
})

test('con el servidor caído se compara, se guarda y la lista funciona', async ({ page }) => {
  await preparar(page, 'caído')
  await page.goto(APP)
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
  await guardar(page)
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  await usarLista(page)
})

test('con el servidor colgado, guardar termina y la lista funciona', async ({ page }) => {
  await page.clock.install()
  await preparar(page, 'colgado')
  await page.goto(APP)
  await comparar(page)
  await guardar(page)
  await expect(page.getByRole('button', { name: 'Guardando…' })).toBeVisible()
  await page.clock.runFor(16_000)
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Guardando…' })).toHaveCount(0)
  await usarLista(page)
})

test('si el Radar no carga, avisa ahí y no afecta a Manual ni a la lista', async ({ page }) => {
  await preparar(page, 'bien')
  await page.route('**/rest/v1/{scans,price_alerts}*', (r) => r.fulfill({ status: 500, json: { message: 'fallo provocado' } }))
  await page.route('**/api/gemini/**', (r) => r.abort())
  await page.goto(APP)
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Radar', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'No se pudo cargar el radar.' })).toBeVisible()
  await usarLista(page)
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
})

async function usarLista(page: Page) {
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Escáner', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.getByLabel('Producto', { exact: true }).fill('Avena')
  await lista.getByLabel('Precio (USD)', { exact: true }).fill('1')
  await lista.getByRole('button', { name: 'Agregar a la lista' }).click()
  await expect(lista.getByLabel('Precio previsto de Avena')).toHaveValue('1')
}
